import { Modal } from './Modal';
import { Button } from './Button';
import { Icon, type IconName } from '@/components/Icon';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive,
  icon,
  loading,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  icon?: IconName;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel}>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 pr-8">
          {icon && (
            <span
              className="w-10 h-10 rounded-xl grid place-items-center bg-[var(--gd-inner)] border border-[var(--gd-line)]"
              style={{ color: destructive ? 'var(--gd-coral)' : 'var(--gd-teal)' }}
            >
              <Icon name={icon} size={20} />
            </span>
          )}
          <h3 className="text-[18px] font-extrabold tracking-tight">{title}</h3>
        </div>
        <p className="text-[13px] text-[var(--gd-muted)] leading-relaxed">{message}</p>
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Button variant="secondary" block onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            block
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
