import {defineConfig} from 'vite';
import mc from '@motion-canvas/vite-plugin';
const motionCanvas = ((mc as any).default ?? mc) as typeof mc;
export default defineConfig({ plugins: [motionCanvas()] });
