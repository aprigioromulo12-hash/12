import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTokenEstimate,
  buildSystemInstruction,
  parseCodeBlocks,
  enhancePromptLogic,
  filterChatHistory,
} from './aiHelpers.ts';

test('formatTokenEstimate accurately estimates tokens from text length', () => {
  assert.equal(formatTokenEstimate(''), 0);
  assert.equal(formatTokenEstimate('   '), 0);
  const estimate = formatTokenEstimate('Como funciona a inteligência artificial generativa?');
  assert.ok(estimate > 5 && estimate < 25);
});

test('buildSystemInstruction generates proper personas and handles custom instructions', () => {
  const instruction = buildSystemInstruction('coder', 'hacker', 'Use TypeScript estrito');
  assert.ok(instruction.includes('engenheiro sênior'));
  assert.ok(instruction.includes('código limpo'));
  assert.ok(instruction.includes('Use TypeScript estrito'));

  const creativeInstruction = buildSystemInstruction('writer', 'creative');
  assert.ok(creativeInstruction.includes('redator sênior'));
  assert.ok(creativeInstruction.includes('imaginativo'));
});

test('parseCodeBlocks extracts code segments, language and metadata', () => {
  const md = `
Aqui está um exemplo de código:
\`\`\`typescript filename=main.ts
const greeting: string = "Olá Mundo";
console.log(greeting);
\`\`\`

E outro em python:
\`\`\`python
def soma(a, b):
    return a + b
\`\`\`
`;
  const blocks = parseCodeBlocks(md);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].language, 'typescript');
  assert.equal(blocks[0].filename, 'main.ts');
  assert.ok(blocks[0].code.includes('greeting'));
  assert.equal(blocks[1].language, 'python');
  assert.ok(blocks[1].code.includes('soma'));
});

test('enhancePromptLogic enriches a simple prompt with structured directives', () => {
  const enhanced = enhancePromptLogic('Criar um plano de estudos de machine learning', 'technical');
  assert.ok(enhanced.includes('[OBJETIVO PRINCIPAL]:'));
  assert.ok(enhanced.includes('Criar um plano de estudos de machine learning'));
  assert.ok(enhanced.includes('especificações técnicas') || enhanced.includes('arquitetura'));
});

test('filterChatHistory limits context window appropriately', () => {
  const messages = [
    { role: 'user', content: 'Mensagem antiga muito longa '.repeat(50) },
    { role: 'assistant', content: 'Resposta antiga muito longa '.repeat(50) },
    { role: 'user', content: 'Mensagem recente' },
    { role: 'assistant', content: 'Resposta recente' },
  ];

  const filtered = filterChatHistory(messages, 50);
  assert.ok(filtered.length <= messages.length);
  assert.equal(filtered[filtered.length - 1].content, 'Resposta recente');
});
