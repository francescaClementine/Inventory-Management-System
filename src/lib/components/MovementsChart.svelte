<script lang="ts">
	import Chart from 'chart.js/auto';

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

		const chart = new Chart(canvas, {
			type: 'bar',
			data: {
				labels,
				datasets: [
					{
						label: 'Stock In',
						data: inData,
						backgroundColor: 'rgba(4, 120, 87, 0.88)',
						borderRadius: 4,
						maxBarThickness: 28
					},
					{
						label: 'Stock Out',
						data: outData,
						backgroundColor: 'rgba(185, 28, 28, 0.88)',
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
							color: '#334155',
							boxWidth: 12,
							usePointStyle: true,
							pointStyle: 'circle'
						}
					}
				},
				scales: {
					x: {
						ticks: {
							color: '#475569'
						},
						grid: {
							display: false
						}
					},
					y: {
						beginAtZero: true,
						ticks: {
							color: '#475569',
							precision: 0
						},
						grid: {
							color: '#e2e8f0'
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
		<div class="absolute inset-0 animate-pulse rounded-lg bg-neutral-100"></div>
	{/if}
	<canvas bind:this={canvas} class={ready ? 'opacity-100' : 'opacity-0'}></canvas>
</div>
