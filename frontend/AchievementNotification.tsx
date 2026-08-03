import React, { useEffect, useState } from 'react';

export interface AchievementData {
	title: string;
	name: string;
	description: string;
	iconUrl?: string;
	rarityText?: string;
	percentage?: number;
}

interface AchievementNotificationProps {
	achievement: AchievementData;
	compactDurationMs?: number;
	expandedDurationMs?: number;
	onComplete?: () => void;
}

// Data URIs de los SVG originales (ViewBox: 425x65 y 425x95)
const compactBackground = `data:image/svg+xml;utf8,${encodeURIComponent(`<?xml version="1.0" encoding="UTF-8"?><svg id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 425 65"><defs><style>.cls-1{fill:none;stroke:#fff;stroke-miterlimit:10;}.cls-2{fill:url(#linear-gradient);}</style><linearGradient id="linear-gradient" x1=".5" y1="32.5" x2="424.5" y2="32.5" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#001b4f"/><stop offset=".27" stop-color="#001235"/><stop offset=".75" stop-color="#00050e"/><stop offset="1" stop-color="#000"/></linearGradient></defs><path class="cls-2" d="M413.13.5H11.87C5.6.5.5,5.6.5,11.87v41.25c0,6.27,5.1,11.37,11.37,11.37h401.25c6.27,0,11.37-5.1,11.37-11.37V11.87c0-6.27-5.1-11.37-11.37-11.37ZM58.5,51.92c0,3.64-2.95,6.58-6.58,6.58H13.08c-3.64,0-6.58-2.95-6.58-6.58V13.08c0-3.64,2.95-6.58,6.58-6.58h38.83c3.64,0,6.58,2.95,6.58,6.58v38.83Z"/><path class="cls-1" d="M413.13.5H11.87C5.6.5.5,5.6.5,11.87v41.25c0,6.27,5.1,11.37,11.37,11.37h401.25c6.27,0,11.37-5.1,11.37-11.37V11.87c0-6.27-5.1-11.37-11.37-11.37ZM58.5,51.92c0,3.64-2.95,6.58-6.58,6.58H13.08c-3.64,0-6.58-2.95-6.58-6.58V13.08c0-3.64,2.95-6.58,6.58-6.58h38.83c3.64,0,6.58,2.95,6.58,6.58v38.83Z"/></svg>`)}`;

const expandedBackground = `data:image/svg+xml;utf8,${encodeURIComponent(`<?xml version="1.0" encoding="UTF-8"?><svg id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 425 95"><defs><style>.cls-1{fill:none;stroke:#fff;stroke-miterlimit:10;}.cls-2{fill:url(#linear-gradient);}</style><linearGradient id="linear-gradient" x1=".5" y1="47.5" x2="424.5" y2="47.5" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#001b4f"/><stop offset=".27" stop-color="#001235"/><stop offset=".75" stop-color="#00050e"/><stop offset="1" stop-color="#000"/></linearGradient></defs><path class="cls-2" d="M413.13.5H11.87C5.6.5.5,7.99.5,17.21v60.59c0,9.21,5.1,16.71,11.37,16.71h401.25c6.27,0,11.37-7.49,11.37-16.71V17.21c0-9.21-5.1-16.71-11.37-16.71ZM58.5,51.92c0,3.64-2.95,6.58-6.58,6.58H13.08c-3.64,0-6.58-2.95-6.58-6.58V13.08c0-3.64,2.95-6.58,6.58-6.58h38.83c3.64,0,6.58,2.95,6.58,6.58v38.83Z"/><path class="cls-1" d="M413.13.5H11.87C5.6.5.5,7.99.5,17.21v60.59c0,9.21,5.1,16.71,11.37,16.71h401.25c6.27,0,11.37-7.49,11.37-16.71V17.21c0-9.21-5.1-16.71-11.37-16.71ZM58.5,51.92c0,3.64-2.95,6.58-6.58,6.58H13.08c-3.64,0-6.58-2.95-6.58-6.58V13.08c0-3.64,2.95-6.58,6.58-6.58h38.83c3.64,0,6.58,2.95,6.58,6.58v38.83Z"/></svg>`)}`;

export const AchievementNotification: React.FC<AchievementNotificationProps> = ({
	achievement,
	compactDurationMs = 4000,
	expandedDurationMs = 5000,
	onComplete,
}) => {
	const [visible, setVisible] = useState(true);
	const [expanded, setExpanded] = useState(false);

	useEffect(() => {
		const expandTimer = setTimeout(() => {
			setExpanded(true);
		}, compactDurationMs);

		const hideTimer = setTimeout(() => {
			setVisible(false);
			if (onComplete) onComplete();
		}, compactDurationMs + expandedDurationMs);

		return () => {
			clearTimeout(expandTimer);
			clearTimeout(hideTimer);
		};
	}, [compactDurationMs, expandedDurationMs, onComplete]);

	if (!visible) return null;

	return (
		<div
			style={{
				position: 'fixed',
				top: '40px',
				right: '40px',
				width: '425px',
				height: expanded ? '95px' : '65px',
				zIndex: 999999,
				color: 'white',
				overflow: 'hidden',
				transition: 'height 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
				fontFamily: '"Motiva Sans", sans-serif, Arial',
				boxSizing: 'border-box',
			}}
		>
			{/* Capa de fondo compacto */}
			<img
				src={compactBackground}
				alt="Fondo compacto"
				style={{
					position: 'absolute',
					left: 0,
					top: 0,
					width: '425px',
					height: '65px',
					opacity: expanded ? 0 : 1,
					transition: 'opacity 0.5s ease',
					pointerEvents: 'none',
				}}
			/>

			{/* Capa de fondo expandido */}
			<img
				src={expandedBackground}
				alt="Fondo expandido"
				style={{
					position: 'absolute',
					left: 0,
					top: 0,
					width: '425px',
					height: '95px',
					opacity: expanded ? 1 : 0,
					transition: 'opacity 0.5s ease',
					pointerEvents: 'none',
				}}
			/>

			{/* Contenedor de contenido alineado al SVG */}
			<div
				style={{
					position: 'relative',
					zIndex: 2,
					width: '100%',
					height: '100%',
					boxSizing: 'border-box',
				}}
			>
				{/* Contenedor exacto para el icono del logro (alineado con el hueco del SVG: x:6.5px, y:6.5px, size:52px) */}
				<div
					style={{
						position: 'absolute',
						left: '6.5px',
						top: '6.5px',
						width: '52px',
						height: '52px',
						borderRadius: '6.5px',
						overflow: 'hidden',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						backgroundColor: '#1b2838',
					}}
				>
					{achievement.iconUrl ? (
						<img
							src={achievement.iconUrl}
							alt={achievement.name}
							style={{ width: '100%', height: '100%', objectFit: 'cover' }}
						/>
					) : (
						<span style={{ fontSize: '26px' }}>🏆</span>
					)}
				</div>

				{/* Contenedor de textos (Nombre, Descripción, Rareza) */}
				<div
					style={{
						position: 'absolute',
						left: '70px',
						top: '8px',
						right: '15px',
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'flex-start',
					}}
				>
					<div
						style={{
							fontSize: '11px',
							fontWeight: 800,
							letterSpacing: '0.8px',
							color: '#90ba3c',
							textTransform: 'uppercase',
							lineHeight: '1.2',
						}}
					>
						{achievement.title || 'LOGRO DESBLOQUEADO'}
					</div>

					<div
						style={{
							fontSize: '15px',
							fontWeight: 700,
							color: '#ffffff',
							whiteSpace: 'nowrap',
							overflow: 'hidden',
							textOverflow: 'ellipsis',
							marginTop: '2px',
						}}
					>
						{achievement.name}
					</div>

					{/* Contenido adicional que aparece suavemente al expandirse */}
					<div
						style={{
							maxHeight: expanded ? '45px' : '0px',
							opacity: expanded ? 1 : 0,
							overflow: 'hidden',
							transition: 'max-height 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease 0.15s',
							marginTop: expanded ? '4px' : '0px',
						}}
					>
						<div
							style={{
								fontSize: '12px',
								color: '#acb2b8',
								lineHeight: '1.3',
								whiteSpace: 'nowrap',
								overflow: 'hidden',
								textOverflow: 'ellipsis',
							}}
						>
							{achievement.description}
						</div>

						{(achievement.rarityText || achievement.percentage !== undefined) && (
							<div
								style={{
									fontSize: '11px',
									color: '#67c1f5',
									fontWeight: 600,
									marginTop: '3px',
								}}
							>
								{achievement.rarityText ? `${achievement.rarityText} ` : ''}
								{achievement.percentage !== undefined ? `· ${achievement.percentage}% de los jugadores` : ''}
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};
