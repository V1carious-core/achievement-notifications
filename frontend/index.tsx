import { definePlugin, IconsModule, Millennium } from '@steambrew/client';
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AchievementNotification, AchievementData } from './AchievementNotification';
import { SteamAchievementService } from './steamService';

const globalSteamService = new SteamAchievementService();

const OverlayRoot: React.FC = () => {
	const [activeNotification, setActiveNotification] = useState<AchievementData | null>(null);

	useEffect(() => {
		console.log('[Achievement Notifications] Listener global de notificaciones activo.');

		globalSteamService.onAchievementUnlocked((data: AchievementData) => {
			console.log('[Achievement Notifications] Notificación de logro recibida:', data);
			setActiveNotification(data);
		});
	}, []);

	if (!activeNotification) return null;

	return (
		<AchievementNotification
			achievement={activeNotification}
			onComplete={() => setActiveNotification(null)}
		/>
	);
};

function injectOverlayRoot() {
	if (typeof document === 'undefined') return;

	let container = document.getElementById('achievement-notifications-root');
	if (!container) {
		container = document.createElement('div');
		container.id = 'achievement-notifications-root';
		container.style.position = 'fixed';
		container.style.top = '0';
		container.style.right = '0';
		container.style.zIndex = '99999999';
		container.style.pointerEvents = 'none';
		document.body.appendChild(container);

		const root = createRoot(container);
		root.render(<OverlayRoot />);
		console.log('[Achievement Notifications] Inyectado en el DOM raíz de Steam');
	}
}

injectOverlayRoot();

// Exponer métodos de intercepción a Millennium
const interceptToast = (callback: any) => {
	console.log('[Achievement Notifications] Millennium interceptToast invocado.');
	return (toastData: any) => {
		console.log('[Achievement Notifications] Interceptado Toast directo de Steam:', toastData);
		if (toastData?.nAppID || toastData?.strAchievementName || toastData?.title || toastData?.eToastType === 2) {
			globalSteamService.fetchAndEmitAchievement(toastData.nAppID || 730, toastData.strAchievementName || 'ACH');
		}
		if (typeof callback === 'function') {
			callback(toastData);
		}
	};
};

try {
	Millennium.exposeObj({ interceptToast });
} catch (e) {
	console.warn('[Achievement Notifications] No se pudo exponer el objeto Millennium:', e);
}

const PluginSettings: React.FC = () => {
	return (
		<div style={{ padding: '24px', color: 'white', fontFamily: '"Motiva Sans", sans-serif' }}>
			<h2 style={{ marginTop: 0, fontSize: '22px' }}>Achievement Notifications</h2>
			<p style={{ opacity: 0.8, fontSize: '14px', lineHeight: '1.5' }}>
				Plugin activo. Las notificaciones emergentes de logros de Steam se capturarán y mostrarán automáticamente con tus SVG animados durante el juego.
			</p>
		</div>
	);
};

export default definePlugin(() => {
	injectOverlayRoot();

	return {
		title: 'Achievement Notifications',
		icon: <IconsModule.Settings />,
		content: <PluginSettings />,
	};
});