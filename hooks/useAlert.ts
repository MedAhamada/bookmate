import { useState, useCallback } from 'react';
import { CustomAlertProps } from '@/components/ui/CustomAlert';

type AlertConfig = Omit<CustomAlertProps, 'visible' | 'theme' | 'onDismiss'>;

export function useAlert() {
  const [config, setConfig] = useState<AlertConfig>({ title: '' });
  const [visible, setVisible] = useState(false);

  const showAlert = useCallback((newConfig: AlertConfig) => {
    setConfig(newConfig);
    setVisible(true);
  }, []);

  const hideAlert = useCallback(() => {
    setVisible(false);
  }, []);

  const alertProps = {
    visible,
    title: config.title,
    message: config.message,
    buttons: config.buttons,
    onDismiss: hideAlert,
  };

  return { alertProps, showAlert };
}
