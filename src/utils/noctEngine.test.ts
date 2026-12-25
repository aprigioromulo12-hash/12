import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseNoctInput,
  buildNoctSystemInstruction,
  sanitizeModelList,
  normalizeThinkingLevelForModel,
  formatMemoryExport,
  parseImportedMemory,
  generateTermuxPythonScript,
  buildLocalIdentitySpec,
  generateOllamaModelfile,
  generateLocalPythonScript,
  buildLocalBundleJson,
} from './noctEngine.ts';
import { MemoryEntry } from '../types/noct.ts';

test('parseNoctInput handles system commands regardless of direct mode', () => {
  const ajuda = parseNoctInput('!ajuda', false, false, false);
  assert.equal(ajuda.kind, 'system_cmd');
  assert.equal(ajuda.systemCommand, 'ajuda');

  const termux = parseNoctInput('!termux', false, false, false);
  assert.equal(termux.kind, 'system_cmd');
  assert.equal(termux.systemCommand, 'termux');

  const localCmd = parseNoctInput('!local', false, false, false);
  assert.equal(localCmd.kind, 'system_cmd');
  assert.equal(localCmd.systemCommand, 'local');

  const img = parseNoctInput('!imagem cristo redentor cyberpunk', false, false, false);
  assert.equal(img.kind, 'image_cmd');
  assert.equal(img.prompt, 'cristo redentor cyberpunk');
});

test('parseNoctInput blocks plain messages when directMode is false and allows with ! or attachments', () => {
  const blocked = parseNoctInput('oi tudo bem', false, false, false);
  assert.equal(blocked.kind, 'blocked');

  const allowedDirect = parseNoctInput('oi tudo bem', false, false, true);
  assert.equal(allowedDirect.kind, 'ai_prompt');
  assert.equal(allowedDirect.mode, 'normal');

  const allowedAttach = parseNoctInput('olha isso', true, false, false);
  assert.equal(allowedAttach.kind, 'ai_prompt');

  const pedagogo = parseNoctInput('!pedagogo frações simples', false, false, false);
  assert.equal(pedagogo.kind, 'ai_prompt');
  assert.equal(pedagogo.mode, 'pedagogo');
  assert.equal(pedagogo.prompt, 'frações simples');

  const learnOverride = parseNoctInput('me chamo Faixa', false, true, true);
  assert.equal(learnOverride.kind, 'ai_prompt');
  assert.equal(learnOverride.mode, 'aprender');

  const webCmd = parseNoctInput('!web cotacao dolar hoje', false, false, false);
  assert.equal(webCmd.kind, 'ai_prompt');
  assert.equal(webCmd.webSearch, true);
  assert.equal(webCmd.prompt, 'cotacao dolar hoje');
});

test('buildNoctSystemInstruction embeds 00_40 identity, mode directive, and last 30 memory items', () => {
  const mem: MemoryEntry[] = Array.from({ length: 35 }, (_, idx) => ({
    id: `m-${idx}`,
    role: idx % 2 === 0 ? 'faixa' : 'luna',
    text: `Mensagem ${idx}`,
    data: '10:00',
  }));

  const sys = buildNoctSystemInstruction('pedagoga', 'Faixa', 'bussola', mem);
  assert.ok(sys.includes('00_40'));
  assert.ok(sys.includes('MODO BÚSSOLA'));
  assert.ok(sys.includes('PERFIL PEDAGOGA'));
  assert.ok(!sys.includes('Mensagem 0\n'));
  assert.ok(sys.includes('Mensagem 34'));
});

test('sanitizeModelList keeps only supported active Gemini models', () => {
  const models = sanitizeModelList('gemini-2.0-flash, gemini-helium, gemini-4-hydrogen');
  assert.deepEqual(models, ['gemini-helium', 'gemini-4-hydrogen']);

  const fallback = sanitizeModelList('invalid-model');
  assert.equal(fallback[0], 'gemini-3.5-flash-lite');
});

test('normalizeThinkingLevelForModel maps unsupported minimal level safely', () => {
  assert.equal(normalizeThinkingLevelForModel('gemini-helium', 'minimal'), 'minimal');
  assert.equal(normalizeThinkingLevelForModel('gemini-4-hydrogen', 'minimal'), 'low');
  assert.equal(normalizeThinkingLevelForModel('gemini-4-hydrogen', 'high'), 'high');
  assert.equal(normalizeThinkingLevelForModel('gemini-3.5-flash-lite', undefined), 'medium');
});

test('formatMemoryExport and parseImportedMemory round-trip correctly', () => {
  const mem: MemoryEntry[] = Array.from({ length: 40 }, (_, i) => ({
    id: `id-${i}`,
    role: i % 2 === 0 ? 'faixa' : 'luna',
    text: `Texto ${i}`,
    data: '12:30',
  }));

  const ctx30 = formatMemoryExport(mem, 'context30');
  const parsed = parseImportedMemory(ctx30);
  assert.equal(parsed.length, 30);
  assert.equal(parsed[0].text, 'Texto 10');
  assert.equal(parsed[29].text, 'Texto 39');
});

test('generateTermuxPythonScript produces runnable Termux CLI character script', () => {
  const py = generateTermuxPythonScript('Faixa', 'faixa');
  assert.ok(py.includes('#!/usr/bin/env python3'));
  assert.ok(py.includes('FIDELIDADE 00_40'));
  assert.ok(py.includes('termux-tts-speak'));
  assert.ok(py.includes('gemini-helium'));
});

test('buildLocalIdentitySpec separates LUNA, NOCT, and fusion identities', () => {
  const spec = buildLocalIdentitySpec('Romulo', 'pedagoga');
  assert.equal(spec.fidelity, '00_40');
  assert.equal(spec.personaName, 'Romulo');
  assert.ok(spec.identities.luna.includes('ESSÊNCIA LUNA'));
  assert.ok(spec.identities.noct.includes('ESSÊNCIA NOCT'));
  assert.ok(spec.identities.fusion_luna_noct.includes('Romulo'));
});

test('generateOllamaModelfile builds valid Modelfile with chosen base model', () => {
  const mf = generateOllamaModelfile('llama3.2:3b', 'Faixa', 'faixa');
  assert.ok(mf.includes('FROM llama3.2:3b'));
  assert.ok(mf.includes('PARAMETER temperature 0.65'));
  assert.ok(mf.includes('ESSÊNCIA LUNA'));
  assert.ok(mf.includes('ESSÊNCIA NOCT'));
});

test('generateLocalPythonScript supports offline Ollama, llama.cpp, LM Studio, and persona switching', () => {
  const py = generateLocalPythonScript('qwen2.5:1.5b', 'Faixa', 'faixa');
  assert.ok(py.includes('11434/api/chat'));
  assert.ok(py.includes('8080/v1/chat/completions'));
  assert.ok(py.includes('1234/v1/chat/completions'));
  assert.ok(py.includes('!trocar'));
  assert.ok(py.includes('qwen2.5:1.5b'));
  assert.ok(!py.includes('GEMINI_API_KEY'));
});

test('buildLocalBundleJson returns parseable JSON with code, identity, and modelfile', () => {
  const raw = buildLocalBundleJson('qwen2.5:3b', 'Faixa', 'faixa', []);
  const parsed = JSON.parse(raw);
  assert.equal(parsed.package, 'LUNA_NOCT_INTELIGENCIA_LOCAL');
  assert.ok(parsed.files['Modelfile.noct'].includes('FROM qwen2.5:3b'));
  assert.ok(parsed.files['noct_local.py'].includes('def main():'));
  assert.ok(parsed.identity.identities.luna.includes('LUNA'));
});
