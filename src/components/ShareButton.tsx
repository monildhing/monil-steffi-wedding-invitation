import { MessageCircle, Share2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { shareInvitation, whatsappShareUrl } from '../services/share';

/** Share the invitation (native share sheet → copy-link fallback). */
export function ShareButton({ className = '', label = 'Share Invitation', tone = 'gold' }: { className?: string; label?: string; tone?: 'gold' | 'outline' }) {
  const toast = useToast();
  const onShare = async () => {
    const result = await shareInvitation();
    if (result === 'copied') toast('Invitation link copied — paste it anywhere to share');
    if (result === 'failed') toast('Copy this page’s link from your browser to share');
  };
  return (
    <button type="button" onClick={onShare} className={`btn ${tone === 'gold' ? 'btn-gold' : 'btn-outline'} ${className}`}>
      <Share2 className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}

/** Direct "send on WhatsApp" link. */
export function WhatsAppButton({ className = '' }: { className?: string }) {
  return (
    <a href={whatsappShareUrl()} target="_blank" rel="noopener noreferrer" className={`btn btn-outline ${className}`}>
      <MessageCircle className="size-4" aria-hidden="true" />
      Send on WhatsApp
    </a>
  );
}

/** Compact icon-only share control (header). */
export function ShareIconButton() {
  const toast = useToast();
  return (
    <button
      type="button"
      onClick={async () => {
        const result = await shareInvitation();
        if (result === 'copied') toast('Invitation link copied');
        if (result === 'failed') toast('Copy this page’s link from your browser to share');
      }}
      aria-label="Share invitation"
      className="flex size-10 items-center justify-center rounded-full border border-gold/40 text-gold-deep transition hover:bg-cream"
    >
      <Share2 className="size-4" aria-hidden="true" />
    </button>
  );
}
