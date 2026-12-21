import { activeCoupleNames, activeDates } from '../config/side';
import { copy } from '../config/wedding';
import { invitationUrl } from '../config/env';

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

/** Share via the native share sheet, falling back to copying the link. */
export async function shareInvitation(): Promise<ShareResult> {
  const url = invitationUrl();
  const data: ShareData = { title: copy.share.title(activeCoupleNames), text: copy.share.text(activeCoupleNames, activeDates.label), url };

  if (typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare(data))) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
      // Fall through to copying (e.g. share blocked inside an in-app browser).
    }
  }
  return (await copyText(url)) ? 'copied' : 'failed';
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall back below */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Direct WhatsApp share link (works on phones and WhatsApp Web). */
export function whatsappShareUrl(): string {
  return `https://wa.me/?text=${encodeURIComponent(`${copy.share.text(activeCoupleNames, activeDates.label)}\n${invitationUrl()}`)}`;
}
