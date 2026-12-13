<script lang="ts">
	import Chart from 'chart.js/auto';
	import { tr } from '#lib/locale.svelte';

	export interface DailyMovementPoint {
		day: string;
		stock_in: number;
		stock_out: number;
	}

	let { days }: { days: DailyMovementPoint[] } = $props();

	let canvas: HTMLCanvasElement | undefined = $state();
	let ready = $state(false);

	function formatDayLabel(isoDate: string): string {
		const date = new Date(`${isoDate}T00:00:00Z`);
		return date.toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric',
			timeZone: 'UTC'
		});
	}

	$effect(() => {
		if (!canvas) return;

		const labels = days.map((d) => formatDayLabel(d.day));
		const inData = days.map((d) => Number(d.stock_in));
		const outData = days.map((d) => Number(d.stock_out));
		const inLabel = tr('chartIn');
		const outLabel = tr('chartOut');

		const chart = new Chart(canvas, {
			type: 'bar',
			data: {
				labels,
				datasets: [
					{
						label: inLabel,
						data: inData,
						backgroundColor: '#3a6b47',
						borderRadius: 4,
						maxBarThickness: 28
					},
					{
						label: outLabel,
						data: outData,
						backgroundColor: '#b83d24',
						borderRadius: 4,
						maxBarThickness: 28
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				interaction: {
					mode: 'index',
					intersect: false
				},
				plugins: {
					legend: {
						position: 'top',
						align: 'end',
						labels: {
							color: '#111827',
							boxWidth: 12,
							usePointStyle: true,
							pointStyle: 'circle'
						}
					}
				},
				scales: {
					x: {
						ticks: {
							color: '#3e4c59'
						},
						grid: {
							display: false
						}
					},
					y: {
						beginAtZero: true,
						ticks: {
							color: '#3e4c59',
							precision: 0
						},
						grid: {
							color: '#d4c8ae'
						}
					}
				}
			}
		});

		ready = true;

		return () => {
			chart.destroy();
		};
	});
</script>

<div class="relative h-64 w-full sm:h-72">
	{#if !ready}
		<div class="absolute inset-0 animate-pulse rounded-lg bg-cream-dark"></div>
	{/if}
	<canvas bind:this={canvas} class={ready ? 'opacity-100' : 'opacity-0'}></canvas>
</div>
