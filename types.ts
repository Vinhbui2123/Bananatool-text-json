
export interface ImagePrompt {
    prompt: string;
    negative_prompt: string;
    style: string;
    aspect_ratio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
    guidance_scale: number;
}
