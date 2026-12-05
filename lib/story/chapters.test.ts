import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORY_CHAPTERS,
  TOTAL_CHAPTERS,
  clampChapterIndex,
  nextChapterIndex,
  prevChapterIndex,
  parseInitialScreenParam,
  isEditableTarget,
} from './chapters';

test('Story engine defines exactly 8 ordered chapters from 01 to 08', () => {
  assert.equal(TOTAL_CHAPTERS, 8);
  assert.equal(STORY_CHAPTERS[0].number, '01');
  assert.equal(STORY_CHAPTERS[7].number, '08');
  STORY_CHAPTERS.forEach((chapter, idx) => {
    assert.equal(chapter.index, idx);
    assert.ok(chapter.infoPoints.length >= 2);
  });
});

test('Navigation bounds clamp cleanly at first and last screens', () => {
  assert.equal(prevChapterIndex(0), 0);
  assert.equal(nextChapterIndex(0), 1);
  assert.equal(nextChapterIndex(7), 7);
  assert.equal(clampChapterIndex(-5), 0);
  assert.equal(clampChapterIndex(99), 7);
});

test('Initial screen query param maps 1-based screen numbers safely', () => {
  assert.equal(parseInitialScreenParam(undefined), 0);
  assert.equal(parseInitialScreenParam('1'), 0);
  assert.equal(parseInitialScreenParam('6'), 5);
  assert.equal(parseInitialScreenParam('8'), 7);
  assert.equal(parseInitialScreenParam('99'), 7);
  assert.equal(parseInitialScreenParam('abc'), 0);
});

test('Keyboard guard ignores navigation shortcuts inside form inputs', () => {
  assert.equal(isEditableTarget('INPUT', false), true);
  assert.equal(isEditableTarget('textarea', false), true);
  assert.equal(isEditableTarget('DIV', true), true);
  assert.equal(isEditableTarget('BODY', false), false);
  assert.equal(isEditableTarget('BUTTON', false), false);
});
