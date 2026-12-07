import {makeProject} from '@motion-canvas/core';
import './global.css';
import main from './scenes/main?scene';
for (const w of [300, 500, 800, 900]) { document.fonts.load(`${w} 40px Cairo`, 'عربي 199'); }
document.fonts.load('20px GMono', 'AI 01');
export default makeProject({ scenes: [main] });
