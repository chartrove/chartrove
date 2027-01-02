import {copyPractitionerContact} from './practitioner-clipboard';

describe('copyPractitionerContact', () => {
  it('copies a contact without triggering navigation', async () => {
    const copy = spyOn(navigator.clipboard, 'writeText').and.resolveTo();
    const event = new MouseEvent('click', {cancelable: true});
    await copyPractitionerContact('person@example.invalid', 'email', event);
    expect(copy).toHaveBeenCalledOnceWith('person@example.invalid');
    expect(event.defaultPrevented).toBeTrue();
    expect(event.cancelBubble).toBeTrue();
  });

  it('offers manual copying only when the clipboard fails and a value exists', async () => {
    const copy = spyOn(navigator.clipboard, 'writeText').and.rejectWith(new Error('Denied'));
    const prompt = spyOn(window, 'prompt');
    await copyPractitionerContact('', 'phone', new Event('click'));
    await copyPractitionerContact('555-0100', 'phone', new Event('click'));
    expect(copy).toHaveBeenCalledOnceWith('555-0100');
    expect(prompt).toHaveBeenCalledOnceWith('Copy this phone manually', '555-0100');
  });
});
