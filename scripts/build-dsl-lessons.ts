// SPDX-License-Identifier: MPL-2.0
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {dslBuilder, lessonWorkspace as workspace} from '@kubohiroya/turbowarp-plus-guides-template/src/specialist-build.mjs';
import * as dsl from './lesson-dsl.ts';
export {guideTargets, isolatePractice, recordCourseBuild} from '@kubohiroya/turbowarp-plus-guides-template/src/specialist-build.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const scale = (combined: boolean) => combined ? 0.55 : 0.675;
export const lessonWorkspace = (project: any, providerId: string, documentId: string, practiceName: string, combined: boolean) =>
    workspace(project, providerId, documentId, practiceName, scale(combined));
export const {buildDslLessons, buildAll, main} = dslBuilder(root, {
    scale,
    adjustPractice(sprite: any, {combined}: {combined: boolean}) {
        if (!combined) return;
        // The unit prefix widens both broadcasts. Move the scoring column and its note together.
        const extraWidth = 90;
        for (const block of Object.values(sprite.blocks) as any[]) {
            if (block.topLevel && block.opcode === 'event_whenbroadcastreceived') block.x += extraWidth;
        }
        for (const note of Object.values(sprite.comments) as any[]) note.x += extraWidth;
    },
    dsl
});
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
