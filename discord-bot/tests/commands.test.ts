import { describe, expect, it } from 'vitest';
import { COMMAND_DEFINITIONS, parseMelodyAutocompleteValue } from '../src/commands/definitions.js';

describe('Slash Command Definitions', () => {
  it('defines all 12 expected Melody music slash commands with valid JSON payloads', () => {
    const jsonList = COMMAND_DEFINITIONS.map((c) => c.toJSON());
    const names = jsonList.map((c) => c.name);

    expect(names).toEqual([
      'play',
      'playlist',
      'queue',
      'nowplaying',
      'lyrics',
      'pause',
      'resume',
      'skip',
      'stop',
      'shuffle',
      'loop',
      'volume',
    ]);

    const playCmd = jsonList.find((c) => c.name === 'play')!;
    const playQueryOpt: any = playCmd.options?.find((o: any) => o.name === 'query');
    expect(playQueryOpt?.autocomplete).toBe(true);
    expect(playQueryOpt?.required).toBe(true);

    const plCmd = jsonList.find((c) => c.name === 'playlist')!;
    const plNameOpt: any = plCmd.options?.find((o: any) => o.name === 'name');
    expect(plNameOpt?.autocomplete).toBe(true);
    expect(plNameOpt?.required).toBe(true);
  });

  it('parses melody:<id> autocomplete selections accurately', () => {
    expect(parseMelodyAutocompleteValue('melody:907')).toBe(907);
    expect(parseMelodyAutocompleteValue('melody:17')).toBe(17);
    expect(parseMelodyAutocompleteValue('Sithira Puthiri')).toBeNull();
    expect(parseMelodyAutocompleteValue('melody:abc')).toBeNull();
  });
});
