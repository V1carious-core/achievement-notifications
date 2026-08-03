import { AchievementData } from './AchievementNotification';

// Declaración de los tipos globales expuestos por el cliente de Steam
declare global {
	interface Window {
		SteamClient?: any;
	}
}

/**
 * Servicio encargado de conectarse a la API interna de Steam,
 * escuchar desbloqueos de logros en tiempo real y consultar sus metadatos.
 */
export class SteamAchievementService {
	private onAchievementUnlockedCallback: ((data: AchievementData) => void) | null = null;
	private unregisterListener: (() => void) | null = null;

	constructor() {
		this.init();
	}

	/**
	 * Inicializa los listeners de notificaciones y eventos de logros de Steam
	 */
	private init() {
		console.log('[Achievement Notifications] Inicializando SteamAchievementService...');

		if (typeof window === 'undefined' || !window.SteamClient) {
			console.warn('[Achievement Notifications] window.SteamClient no está disponible aún. Reintentando en 2s...');
			setTimeout(() => this.init(), 2000);
			return;
		}

		try {
			// Listener 1: Capturar cualquier emergente enviado por Steam (Toasts)
			if (window.SteamClient?.Toasts?.RegisterForToastNotification) {
				console.log('[Achievement Notifications] Hooking SteamClient.Toasts...');
				window.SteamClient.Toasts.RegisterForToastNotification((...args: any[]) => {
					console.log('[Achievement Notifications] Toast interceptado:', args);
					const toast = args[0] || args;
					this.handleSteamToast(toast);
				});
			}

			// Listener 2: Capturar notificaciones globales de SteamClient
			if (window.SteamClient?.Notifications?.RegisterForNotifications) {
				console.log('[Achievement Notifications] Hooking SteamClient.Notifications...');
				this.unregisterListener = window.SteamClient.Notifications.RegisterForNotifications((...args: any[]) => {
					console.log('[Achievement Notifications] Notificación global interceptada:', args);
					const notification = args[0] || args;
					this.handleSteamNotification(notification);
				});
			}

			// Listener 3: Capturar eventos directos de desbloqueo de estadísticas
			if (window.SteamClient?.Stats?.RegisterForAchievementUnlocks) {
				console.log('[Achievement Notifications] Hooking SteamClient.Stats.RegisterForAchievementUnlocks...');
				window.SteamClient.Stats.RegisterForAchievementUnlocks((appid: number, achievementName: string) => {
					console.log(`[Achievement Notifications] Logro desbloqueado directamente: AppID ${appid}, ${achievementName}`);
					this.fetchAndEmitAchievement(appid, achievementName);
				});
			}

			// Listener 4: Hookeo universal en window.SteamClient.Overlay / OverlayToast
			if (window.SteamClient?.Overlay?.RegisterForOverlayNotification) {
				window.SteamClient.Overlay.RegisterForOverlayNotification((...args: any[]) => {
					console.log('[Achievement Notifications] Overlay Notification:', args);
					const data = args[0];
					if (data?.nAppID || data?.strAchievementName) {
						this.fetchAndEmitAchievement(data.nAppID, data.strAchievementName);
					}
				});
			}

			// Polling preventivo cada 3 segundos: Verificar si el juego actualmente activo ha desbloqueado algún logro nuevo recientemente
			setInterval(() => this.checkRecentUnlockedAchievements(), 3000);
		} catch (error) {
			console.error('[Achievement Notifications] Error al registrar listeners de Steam:', error);
		}



	}

	/**
	 * Permite a la interfaz del plugin suscribirse a logros desbloqueados
	 */
	public onAchievementUnlocked(callback: (data: AchievementData) => void) {
		this.onAchievementUnlockedCallback = callback;
	}

	/**
	 * Procesa Toasts emergentes enviados por el gestor de Notificaciones de Steam (Overlay / Client)
	 */
	private handleSteamToast(toast: any) {
		if (!toast) return;

		// Si el toast pertenece a un logro (eToastType == 2 o eNotificationType == 2 o datos de logro)
		const isAchievement =
			toast.eToastType === 2 ||
			toast.eNotificationType === 2 ||
			toast.notification_type === 'achievement' ||
			toast.nAppID !== undefined ||
			(toast.title && toast.body);

		if (isAchievement) {
			console.log('[Achievement Notifications] Toast de logro capturado con éxito:', toast);

			const appid = toast.nAppID || toast.appid || toast.gameid;
			const achievementId = toast.strAchievementName || toast.achievement_name || toast.achievementId;

			if (appid && achievementId) {
				this.fetchAndEmitAchievement(appid, achievementId);
			} else {
				// Si el toast contiene directamente el nombre, la descripción y el icono
				this.emitAchievement({
					title: 'LOGRO DESBLOQUEADO',
					name: toast.title || toast.strTitle || 'Logro Desbloqueado',
					description: toast.body || toast.strBody || '',
					iconUrl: toast.icon || toast.strIconURL || toast.logo || '',
				});
			}
		}
	}

	/**
	 * Procesa notificaciones genéricas emitidas por Steam
	 */

	private handleSteamNotification(notification: any) {
		if (!notification) return;

		// Notificación de tipo Logro Desbloqueado (Type 2 o eNotificationType == 2 en Steam API)
		if (notification.type === 2 || notification.eNotificationType === 2 || notification.notification_type === 'achievement') {
			console.log('[Achievement Notifications] Logro detectado desde Notificación de Steam:', notification);

			const appid = notification.appid || notification.gameid || notification.nAppID;
			const achievementId = notification.achievement_name || notification.strAchievementName || notification.achievementId;

			if (appid && achievementId) {
				this.fetchAndEmitAchievement(appid, achievementId);
			} else if (notification.title && notification.body) {
				// Fallback directo si la notificación trae textos preformateados
				this.emitAchievement({
					title: 'LOGRO DESBLOQUEADO',
					name: notification.title,
					description: notification.body,
					iconUrl: notification.icon_url || notification.strIconURL,
				});
			}
		}
	}

	/**
	 * Obtiene los metadatos completos (nombre, descripción, icono real, rareza) desde Steam
	 */
	public async fetchAndEmitAchievement(appid: number, achievementId: string) {
		console.log(`[Achievement Notifications] Obteniendo datos para appid: ${appid}, achievement: ${achievementId}`);

		let name = achievementId;
		let description = '';
		let iconUrl = '';
		let percentage: number | undefined = undefined;
		let rarityText: string | undefined = undefined;

		try {
			// Intentar obtener detalles del logro via SteamClient.Stats
			if (window.SteamClient?.Stats?.GetAchievementInfo) {
				const info = await window.SteamClient.Stats.GetAchievementInfo(appid, achievementId);
				if (info) {
					name = info.strName || info.name || name;
					description = info.strDescription || info.description || '';
					iconUrl = info.strIconURL || info.iconUrl || info.icon || '';
				}
			}

			// Intentar obtener porcentajes globales para calcular la rareza
			percentage = await this.fetchGlobalAchievementPercentage(appid, achievementId);

			if (percentage !== undefined) {
				if (percentage <= 10.0) {
					rarityText = 'Muy Raro';
				} else if (percentage <= 25.0) {
					rarityText = 'Raro';
				} else {
					rarityText = 'Común';
				}
			}

			// Emitir logro con datos reales
			this.emitAchievement({
				title: 'LOGRO DESBLOQUEADO',
				name: name,
				description: description,
				iconUrl: iconUrl,
				percentage: percentage !== undefined ? parseFloat(percentage.toFixed(1)) : undefined,
				rarityText: rarityText,
			});
		} catch (err) {
			console.error('[Achievement Notifications] Error obteniendo metadatos del logro:', err);
		}
	}

	/**
	 * Consulta las estadísticas globales de Steam para obtener el porcentaje de desbloqueo
	 */
	private async fetchGlobalAchievementPercentage(appid: number, achievementId: string): Promise<number | undefined> {
		try {
			const response = await fetch(
				`https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v1/?gameid=${appid}`
			);
			if (response.ok) {
				const data = await response.json();
				const achievements = data?.achievementpercentages?.achievements;
				if (Array.isArray(achievements)) {
					const found = achievements.find(
						(a: any) => a.name.toLowerCase() === achievementId.toLowerCase()
					);
					if (found && typeof found.percent === 'number') {
						return found.percent;
					}
				}
			}
		} catch (e) {
			console.warn('[Achievement Notifications] No se pudo obtener el porcentaje global desde Web API:', e);
		}
		return undefined;
	}

	private lastSeenUnlockTime: number = Math.floor(Date.now() / 1000) - 10;
	private processedAchievements = new Set<string>();

	/**
	 * Monitorea si el juego actualmente en ejecución ha desbloqueado algún logro en los últimos segundos
	 */
	private async checkRecentUnlockedAchievements() {
		try {
			if (!window.SteamClient?.App?.GetRunningAppIDOfType) return;
			
			const runningAppId = await window.SteamClient.App.GetRunningAppIDOfType(1);
			if (!runningAppId || runningAppId === 0) return;

			if (window.SteamClient?.Stats?.GetAchievementAndUnlockTime) {
				const achList = await window.SteamClient.Stats.GetAchievementAndUnlockTime(runningAppId);
				if (Array.isArray(achList)) {
					for (const item of achList) {
						const unlockTime = item.unlock_time || item.rtUnlockTime || item.unlockTime;
						const achName = item.strID || item.name || item.strAchievementName;

						if (unlockTime > this.lastSeenUnlockTime && achName) {
							const key = `${runningAppId}:${achName}:${unlockTime}`;
							if (!this.processedAchievements.has(key)) {
								this.processedAchievements.add(key);
								this.lastSeenUnlockTime = Math.max(this.lastSeenUnlockTime, unlockTime);
								console.log(`[Achievement Notifications] ¡LOGRO RECIENTE DETECTADO VÍA POLLING! Game: ${runningAppId}, Achievement: ${achName}`);
								this.fetchAndEmitAchievement(runningAppId, achName);
							}
						}
					}
				}
			}
		} catch (e) {
			// Ignorar silenciosamente si no hay juego en ejecución
		}
	}

	private emitAchievement(data: AchievementData) {

		if (this.onAchievementUnlockedCallback) {
			this.onAchievementUnlockedCallback(data);
		}
	}

	public destroy() {
		if (typeof this.unregisterListener === 'function') {
			try {
				this.unregisterListener();
			} catch (e) {
				console.warn('[Achievement Notifications] Error cleaning up listener:', e);
			}
		}
	}

}
