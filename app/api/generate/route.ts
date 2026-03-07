import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { systemPrompt } from './prompt_refinement';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { template_id, image_url, user_note, image_count = 2 } = body

        if (!template_id || !image_url) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Initialize OpenAI
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        // 1. Check Credits & Rate Limit
        let { data: profiles, error: profileError } = await supabase
            .from('user_profiles')
            .select('credits, last_generated_at')
            .eq('id', user.id)
            .single()

        if (profileError || !profiles) {
            // If profile missing, attempt to create it (Self-healing)
            console.log("Profile not found for user, attempting to create...", user.id);

            const { error: insertError } = await supabase
                .from('user_profiles')
                .insert([{
                    id: user.id,
                    email: user.email!,
                    credits: 10, // Default start credits
                    full_name: user.user_metadata?.full_name || '',
                }]);

            if (insertError) {
                console.error("Failed to create profile:", insertError);
                return NextResponse.json({ error: 'Profile not found and creation failed' }, { status: 404 });
            }

            // Retry fetching the profile
            const retry = await supabase
                .from('user_profiles')
                .select('credits, last_generated_at')
                .eq('id', user.id)
                .single();

            if (retry.error || !retry.data) {
                return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
            }

            profiles = retry.data;
        }

        // Rate Limit Check (1 generate / 30 seconds)
        if (profiles.last_generated_at) {
            const lastGen = new Date(profiles.last_generated_at).getTime();
            const now = Date.now();
            const diffSeconds = (now - lastGen) / 1000;

            if (diffSeconds < 30) {
                return NextResponse.json({
                    error: `Rate limit exceeded. Please wait ${Math.ceil(30 - diffSeconds)} seconds.`
                }, { status: 429 })
            }
        }

        const currentTokens = profiles.credits
        const tokensRequired = image_count === 4 ? 2 : 1

        if (currentTokens < tokensRequired) {
            return NextResponse.json({ error: 'Insufficient tokens' }, { status: 402 })
        }

        // 2. Lock Credits & Update Rate Limit
        // Deduct tokens BEFORE generation to prevent abuse
        const { error: updateError } = await supabase
            .from('user_profiles')
            .update({
                credits: currentTokens - tokensRequired,
                last_generated_at: new Date().toISOString()
            })
            .eq('id', user.id)

        if (updateError) {
            return NextResponse.json({ error: 'Failed to process credits' }, { status: 500 })
        }

        // 3. Load Template Info
        const { data: template, error: templateError } = await supabase
            .from('templates')
            .select('id, name, preview_image_path')
            .eq('id', template_id)
            .single()

        if (templateError || !template) {
            // Refund tokens
            await supabase.from('user_profiles').update({ credits: currentTokens }).eq('id', user.id)
            return NextResponse.json({ error: 'Template not found' }, { status: 404 })
        }

        try {
            // 4. Prompt Refinement (GPT-4o-mini Text Only)
            // This ONLY generates the optimal text prompt - NO images involved here
            // Maximum output: 100 tokens
            const refinementResponse = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    {
                        role: "system",
                        content: systemPrompt
                    },
                    {
                        role: "user",
                        content: `Template Name: ${template.name}\nUser Note: ${user_note || "None"}\n\nGenerate the prompt.`
                    }
                ],
                max_tokens: 100, // Maximum 100 tokens for refined prompt output
            });

            const refinedPrompt = refinementResponse.choices[0].message.content?.trim() || `Product in style of ${template.name}`;
            console.log("Refined Prompt:", refinedPrompt);

            // 5. Image Generation with gpt-image-1 (Multiple Input Images)
            // According to OpenAI docs: gpt-image-1 supports multiple input images with high fidelity
            // The first image is preserved with higher fidelity

            // Helper function to save image to temp file and return path
            async function saveToTempFile(source: string, filename: string): Promise<string> {
                const tempDir = path.join(process.cwd(), 'tmp');

                // Ensure tmp directory exists
                if (!fs.existsSync(tempDir)) {
                    fs.mkdirSync(tempDir, { recursive: true });
                }

                const tempPath = path.join(tempDir, filename);

                if (source.startsWith('data:')) {
                    // Base64 data URI
                    const base64Data = source.split(',')[1];
                    const buffer = Buffer.from(base64Data, 'base64');
                    fs.writeFileSync(tempPath, buffer);
                } else if (source.startsWith('http')) {
                    // URL - download it
                    const res = await fetch(source);
                    const buffer = Buffer.from(await res.arrayBuffer());
                    fs.writeFileSync(tempPath, buffer);
                } else {
                    // Local file path - copy it
                    fs.copyFileSync(source, tempPath);
                }

                return tempPath;
            }

            // Prepare template image path (style reference)
            const templatePath = path.join(process.cwd(), 'public', template.preview_image_path);

            // Save user's product image to temp file
            const productTempPath = await saveToTempFile(image_url, `product-${Date.now()}.png`);

            try {
                // Call gpt-image-1 with multiple images using fs.createReadStream
                // Pattern from OpenAI example:
                // image: [fs.createReadStream("woman.jpg"), fs.createReadStream("logo.png")]
                // User product first for high fidelity preservation
                const imageGenResponse = await openai.images.edit({
                    model: "gpt-image-1",
                    image: [
                        fs.createReadStream(productTempPath),  // User product (high fidelity)
                        fs.createReadStream(templatePath)      // Template (style reference)
                    ],
                    prompt: refinedPrompt,
                    n: image_count,
                    size: "1024x1024",
                    response_format: "b64_json",
                    // input_fidelity: "high" // Enable high input fidelity
                });

                // Clean up temp file
                if (fs.existsSync(productTempPath)) {
                    fs.unlinkSync(productTempPath);
                }

                if (!imageGenResponse.data || imageGenResponse.data.length === 0) {
                    throw new Error("No image data received from OpenAI");
                }

                // Extract base64 images from response
                const images = imageGenResponse.data.map((img) => img.b64_json!);

                // 6. Upload to Supabase Storage & Save to DB
                const savedImages: string[] = [];

                for (const base64Image of images) {
                    try {
                        const imageBuffer = Buffer.from(base64Image, 'base64');
                        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.png`;

                        // Upload to Storage
                        const { error: uploadError } = await supabase.storage
                            .from('generated_images')
                            .upload(fileName, imageBuffer, {
                                contentType: 'image/png',
                                upsert: false
                            });

                        if (uploadError) {
                            console.error("Storage upload error:", uploadError);
                            // Fallback to base64 data URI
                            savedImages.push(`data:image/png;base64,${base64Image}`);
                            continue;
                        }

                        // Get Public URL
                        const { data: { publicUrl } } = supabase.storage
                            .from('generated_images')
                            .getPublicUrl(fileName);

                        savedImages.push(publicUrl);

                    } catch (saveError) {
                        console.error("Error saving image:", saveError);
                        // Fallback to base64 data URI
                        savedImages.push(`data:image/png;base64,${base64Image}`);
                    }
                }

                // Record in Database
                const { error: dbError } = await supabase
                    .from('generated_images')
                    .insert({
                        user_id: user.id,
                        template_id: template_id,
                        template_name: template.name,
                        image_urls: savedImages,
                        created_at: new Date().toISOString()
                    });

                if (dbError) {
                    console.error("Database record error:", dbError);
                    throw new Error(`Failed to save image history: ${dbError.message}`);
                }

                return NextResponse.json({
                    images: savedImages,
                    credits_remaining: currentTokens - tokensRequired,
                    refined_prompt: refinedPrompt
                });

            } catch (aiError: any) {
                console.error("OpenAI Generation Error:", aiError);

                // Clean up temp file if it still exists
                try {
                    if (fs.existsSync(productTempPath)) {
                        fs.unlinkSync(productTempPath);
                    }
                } catch (cleanupError) {
                    console.error("Failed to clean up temp file:", cleanupError);
                }

                // Refund on generation error
                await supabase.from('user_profiles').update({ credits: currentTokens }).eq('id', user.id);

                const errorMessage = aiError?.error?.message || aiError.message || 'Failed to generate image';
                return NextResponse.json({ error: `Generation failed: ${errorMessage}` }, { status: 500 });
            }

        } catch (error) {
            console.error("Server Error:", error);
            return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
        }
    } catch (error) {
        console.error("Server Error:", error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}