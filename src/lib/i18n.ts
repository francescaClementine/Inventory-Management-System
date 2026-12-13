import type { ProductUnit } from '#lib/schemas/product';
import type { MovementReason } from '#lib/schemas/stock';

export type Locale = 'en';

export type CategoryIconKey =
	'rice' | 'spices' | 'oil' | 'meat' | 'veg' | 'dairy' | 'bev' | 'cleaning' | 'packaging' | 'other';

const CATEGORY_ICONS: Record<string, CategoryIconKey> = {
	'Rice and Grains': 'rice',
	Spices: 'spices',
	'Oil and Coconut': 'oil',
	'Fish and Meat': 'meat',
	'Vegetables and Greens': 'veg',
	'Dairy and Eggs': 'dairy',
	Beverages: 'bev',
	'Cleaning and Gas': 'cleaning',
	Packaging: 'packaging'
};

export const UNIT_LABELS: Record<Locale, Record<ProductUnit, { short: string; full: string }>> = {
	en: {
		kg: { short: 'kg', full: 'Kilogram (kg)' },
		g: { short: 'g', full: 'Gram (g)' },
		litre: { short: 'litre', full: 'Litre (L)' },
		ml: { short: 'ml', full: 'Millilitre (ml)' },
		pcs: { short: 'pcs', full: 'Pieces (pcs)' },
		dozen: { short: 'dozen', full: 'Dozen' },
		packet: { short: 'packet', full: 'Packet' },
		bunch: { short: 'bunch', full: 'Bunch' }
	}
};

export const REASON_LABELS: Record<Locale, Record<MovementReason, string>> = {
	en: {
		purchase: 'Purchase',
		used_in_kitchen: 'Used in kitchen',
		wasted: 'Wasted',
		returned_to_supplier: 'Returned to supplier',
		staff_food: 'Staff food',
		adjustment: 'Count fix'
	}
};

const translations = {
	en: {
		appName: 'Kitchen Stock',
		skipToContent: 'Skip to main content',
		owner: 'Owner',
		staff: 'Staff',
		logOut: 'Log out',
		navDashboard: 'Home',
		navItems: 'Items',
		navStockIn: 'Stock In',
		navStockOut: 'Stock Out',
		navClosing: 'Closing count',
		navHistory: 'History',
		navReports: 'Reports',
		navSettings: 'Settings',

		// Login
		loginSubtitle: 'Sign in to check stock, kitchen use, and what to buy.',
		email: 'Email',
		password: 'Password',
		signIn: 'Sign in',
		signingIn: 'Signing in...',
		quickDemoLogin: 'Quick Demo Login',
		ownerDemo: 'Owner Demo',
		staffDemo: 'Staff Demo',
		ownerDemoFilled: 'Owner demo details filled — tap Sign in above.',
		staffDemoFilled: 'Staff demo details filled — tap Sign in above.',

		// Dashboard
		welcomeTitle: 'Welcome to Kerala Kitchen Stock',
		welcomeBodyOwner:
			'Use the 3 big buttons below to record stock coming in, kitchen usage, or check what to buy. You can reset demo data anytime in Settings.',
		welcomeBodyStaff:
			'Use the 3 big buttons below to add purchases, record kitchen usage, or see what items need buying.',
		gotIt: 'Got it',
		btnStockCameIn: 'Stock came in',
		btnStockCameInSub: 'Bought or delivered to store',
		btnUsedWasted: 'Used / wasted',
		btnUsedWastedSub: 'Kitchen prep, spoiled, or staff food',
		btnWhatToBuy: 'What to buy',
		btnWhatToBuySub: 'Low-stock & shopping list',
		totalItems: 'Total items',
		activeStoreItems: 'Active kitchen & store items',
		totalStockValue: 'Total stock value',
		basedOnPricePaid: 'Based on price paid',
		lowStockItems: 'Low-stock items',
		atOrBelowAlert: 'At or below alert level',
		usedOutToday: 'Used / out today',
		unitsTakenToday: 'Units taken out today',
		last7DaysTitle: 'Last 7 days activity',
		last7DaysSub: 'Daily stock in vs used',
		noActivity7d: 'No activity in last 7 days',
		chartIn: 'Stock In',
		chartOut: 'Used / Out',
		lowStockAlertsTitle: 'What needs buying soon',
		lowStockAlertsSub: 'Tap Stock In when bought',
		allStockHealthy: 'All kitchen stock looks good',
		noLowStockItems: 'Nothing is running low right now.',
		outOfStock: 'Out of stock',
		lowStock: 'Low stock',
		alertAtLabel: 'alert at',
		emptyStoreTitle: 'Your kitchen store is empty',
		emptyStoreOwner: 'First create categories, then add your kitchen items to track stock.',
		emptyStoreStaff: 'Items added by the owner will show up here.',
		manageCategories: 'Manage categories',
		addItem: '+ Add item',
		viewItems: 'View items',

		// Items list & form
		itemsTitle: 'Items',
		itemSingular: 'item',
		itemPlural: 'items',
		foundSuffix: 'found',
		searchItemsPlaceholder: 'Search items by name...',
		allCategories: 'All categories',
		showArchived: 'Show archived',
		search: 'Search',
		reset: 'Reset',
		clearFilters: 'Clear filters',
		noItemsMatchTitle: 'No items match your search',
		noItemsMatchSub: 'Try another item name or choose All categories.',
		noItemsYetTitle: 'No items added yet',
		noItemsYetOwner: 'Add your first kitchen ingredient or store item to start tracking.',
		noItemsYetStaff: 'Ask the owner to add kitchen items first.',
		colItem: 'Item',
		colCategory: 'Category',
		colPriceUnit: 'Price / unit',
		colStock: 'In store',
		colActions: 'Actions',
		archivedBadge: 'Archived',
		edit: 'Edit',
		archive: 'Archive',
		restore: 'Restore',
		restoring: 'Restoring...',
		previous: 'Previous',
		next: 'Next',
		pageOf: 'Page',
		ofWord: 'of',
		archiveDialogTitle: 'Hide this item?',
		archiveDialogDesc:
			'will be moved to archived items. Past kitchen history stays safe and you can restore it anytime.',
		cancel: 'Cancel',
		working: 'Working...',
		addItemHeading: 'Add item',
		addItemSub: 'Add a new kitchen ingredient or supply.',
		editItemHeading: 'Edit item',
		backToItems: '← Back to items',
		currentStockNote: 'In store now (changed only via Stock In / Stock Out)',
		itemNameLabel: 'Item name',
		itemNamePlaceholder: 'e.g. Palakkadan Matta Rice',
		categoryLabel: 'Category',
		noCategoriesYetOption: 'No categories yet — create one first',
		selectCategoryOption: 'Choose a category',
		unitLabel: 'Unit',
		pricePaidLabel: 'Price paid per unit (₹)',
		pricePaidHint: 'Optional — helps show total store stock value.',
		lowStockAlertLabel: 'Low-stock alert at',
		lowStockAlertHint: 'Shows on "What to buy" when stock drops to this number.',
		supplierLabel: 'Supplier',
		optionalTag: '(optional)',
		supplierPlaceholder: 'e.g. Chalai Veg Market',
		photoLabel: 'Photo',
		photoHint: '(optional, max 5 MB)',
		removePhoto: 'Remove current photo',
		creatingItem: 'Adding...',
		savingItem: 'Saving...',
		createItemBtn: 'Add item',
		saveChangesBtn: 'Save changes',
		noCategoriesBannerTitle: 'Create a category first',
		noCategoriesBannerBody: 'Items belong to a category like Rice, Spices, or Vegetables.',

		// Stock In & Stock Out & Picker
		stockInTitle: 'Stock came in',
		stockInSub: 'Tap item, choose quantity bought or added, and save.',
		stockOutTitle: 'Used / wasted',
		stockOutSub: 'Tap item, choose quantity used or wasted, and save.',
		historyBtn: 'History',
		noActiveItemsTitle: 'No active items in store',
		noActiveItemsInSub: 'Add or restore an item before adding stock.',
		noActiveItemsOutSub: 'Add or restore an item before recording usage.',
		goToItems: 'Go to Items',
		pickItemLabel: 'Which item?',
		tapToSearchItem: 'Tap to search item...',
		changeBtn: 'Change',
		inStoreLabel: 'In store',
		noMatchingItems: 'No matching items found.',
		qtyAddedLabel: 'How much came in?',
		qtyOutLabel: 'How much used / out?',
		decreaseQty: 'Decrease quantity',
		increaseQty: 'Increase quantity',
		reasonLabel: 'Why?',
		supplierShopPlaceholder: 'e.g. Kalady Rice Mill',
		noteLabel: 'Note',
		noteInPlaceholder: 'Bill number or delivery note',
		noteOutPlaceholder: 'e.g. Lunch prep, spoiled, or staff tea',
		savingStockIn: 'Saving...',
		saveStockInBtn: 'Save Stock In',
		savingStockOut: 'Saving...',
		saveStockOutBtn: 'Save Stock Out',
		outOfStockWarn: 'None left in store. Record Stock came in first.',
		addStockNowBtn: '+ Add Stock',
		notEnoughWarnPrefix: 'Only',
		notEnoughWarnSuffix: 'left in store — cannot take out more than available.',
		toastStockInAdded: 'Added',
		toastStockNow: 'now in store',
		toastStockOutSaved: 'Recorded',
		toastStockLeft: 'left',
		toastDismiss: 'Close',

		// History
		historyTitle: 'Stock History',
		entrySingular: 'entry',
		entryPlural: 'entries',
		entriesRecorded: 'recorded',
		allItems: 'All items',
		allTypes: 'All types',
		typeIn: 'Stock In',
		typeOut: 'Used / Out',
		fromDate: 'From date',
		toDate: 'To date',
		filterBtn: 'Filter',
		noHistoryFilteredTitle: 'No entries match these filters',
		noHistoryFilteredSub: 'Try clearing the filters or picking a wider date range.',
		noHistoryYetTitle: 'No stock activity yet',
		noHistoryYetSub: 'When someone adds stock or records kitchen use, it will show up here.',
		colDate: 'Date',
		colType: 'Type',
		colQty: 'Quantity',
		colReason: 'Reason',
		colSupplierNote: 'Supplier / Note',
		colBy: 'By',
		byWord: 'by',

		// Reports
		reportsTitle: 'Reports',
		reportsSub: 'Check stock value, what to buy, and kitchen usage.',
		exportCsv: 'Download CSV',
		printPdf: 'Print / PDF',
		tabCurrentStock: 'Current Stock',
		tabLowStock: 'What to Buy',
		tabMovements: 'Usage & Top Items',
		presetsLabel: 'Quick dates:',
		presetToday: 'Today',
		preset7d: '7 days',
		preset30d: '30 days',
		presetMonth: 'This month',
		applyBtn: 'Apply',
		noReportItemsTitle: 'No active items to show',
		noReportItemsSub: 'Add items to view the store stock report.',
		colUnit: 'Unit',
		colStockValue: 'Stock value',
		totalLabel: 'Total',
		noBuyItemsTitle: 'Nothing needed right now',
		noBuyItemsSub: 'All kitchen items are above their low-stock alert level.',
		colAlertAt: 'Alert at',
		colShortBy: 'Need to buy',
		summaryEntries: 'Entries',
		summaryTotalIn: 'Total Stock In',
		summaryTotalOut: 'Total Used / Out',
		top10Title: 'Top 10 Most Used Items',
		top10Sub: 'Items used most in the kitchen',
		exportTop10Csv: 'Download Top 10 CSV',
		noOutInRange: 'No usage entries found in this date range.',
		colTotalUsed: 'Total used',
		colEntries: 'Entries',
		noEntriesRangeTitle: 'No entries in this date range',
		noEntriesRangeSub: 'Try another date preset or clear the category filter.',

		// Perishables, Batches & Wastage
		useBeforeLabel: 'Use before date',
		useBeforeClear: 'No date',
		useBeforeToday: 'Today',
		useBefore2d: '+2 days',
		useBefore7d: '+7 days',
		expiringCardTitle: 'Expiring in 2 days',
		expiringCardSub: 'Expired or near use-before date',
		expiringListTitle: 'Expiring in 2 days',
		expiringListSub: 'Use oldest stock first or mark wasted',
		noExpiringItems: 'Nothing expiring in the next 2 days',
		noExpiringSub: 'All dated batches are fresh.',
		expiredBadge: 'Expired',
		expiresTodayBadge: 'Use today',
		expiresTomorrowBadge: 'Tomorrow',
		expiresIn2dBadge: 'In 2 days',
		useFirstBtn: 'Use / Out',
		oldestBatchesTitle: 'Oldest stock first',
		batchUseBefore: 'Use before',
		batchNoExpiry: 'No use-before date',
		batchReceived: 'Added',
		tabWastage: 'Wastage',
		preset6m: '6 months',
		wastageSummaryTitle: 'Total wasted value',
		wastageByMonthTitle: 'Wasted by month',
		wastageByMonthSub: 'Quantity and value lost each month',
		wastageByItemTitle: 'Wasted by item',
		wastageByItemSub: 'Sorted by highest loss',
		colMonth: 'Month',
		colQtyWasted: 'Qty wasted',
		colValueWasted: 'Value wasted',
		noWastageTitle: 'No wasted stock recorded',
		noWastageSub: 'No items marked as Wasted in this date range.',
		toastUseBefore: 'Use before',

		// Closing count & Variance
		closingTitle: 'Closing count',
		closingSub: 'Count what is physically left at end of day. Leave unchanged items blank.',
		closingCategoryJump: 'Filter category',
		closingSystemStock: 'System',
		closingPhysicalLabel: 'Actual left',
		closingMissing: 'Missing',
		closingExtra: 'Extra',
		closingMatches: 'Matches',
		closingSameBtn: 'Same',
		closingSaveBtn: 'Save closing count',
		closingSavingBtn: 'Saving closing count...',
		closingChangedCount: 'changed',
		closingSummaryTitle: 'Closing count saved',
		closingSummaryEmpty: 'No stock differences found — nothing needed changing.',
		closingPartialWarn: 'Some items could not be updated:',
		closingWasLabel: 'Was',
		closingCountedLabel: 'Counted',
		tabVariance: 'Variance',
		varianceByDayTitle: 'Stock variance by day',
		varianceByDaySub: 'Daily missing and extra stock from closing counts (waste / shrinkage check)',
		varianceByItemTitle: 'Stock variance by item',
		varianceByItemSub: 'Items with repeated missing or extra counts',
		varianceNetLossTitle: 'Net variance value',
		varianceMissingEntries: 'Missing counts',
		varianceExtraEntries: 'Extra counts',
		colVarianceDay: 'Day',
		colChecks: 'Adjustments',
		colNetVariance: 'Net difference',
		colStatus: 'Indicator',
		varianceShortage: 'Shortage',
		varianceSurplus: 'Surplus',
		varianceBalanced: 'Balanced',
		noVarianceTitle: 'No stock variance recorded',
		noVarianceSub:
			'When staff save a Closing count with differences, daily and item variance will show here.',

		// Settings & Categories
		settingsTitle: 'Settings',
		settingsSub: 'Owner controls, categories, and demo data reset.',
		itemCategoriesTitle: 'Item categories',
		itemCategoriesSub: 'Add, rename, or remove kitchen categories.',
		resetDemoTitle: 'Reset demo data',
		resetDemoDesc:
			'Replaces current items, categories, and history with the 54-item Kerala restaurant sample data.',
		resetDemoBtn: 'Reset demo data',
		resettingDemo: 'Resetting...',
		resetConfirmTitle: 'Reset demo data?',
		resetConfirmDesc:
			'All current items and history will be replaced with the fresh Kerala restaurant demo dataset. Logins stay active.',
		categoriesTitle: 'Categories',
		categoriesSub: 'Organise items with clear icons and groups.',
		addCategoryLabel: 'Add category',
		addCategoryPlaceholder: 'e.g. Rice and Grains, Spices, Fish and Meat',
		addCategoryBtn: 'Add category',
		addingCategory: 'Adding...',
		noCategoriesTitle: 'No categories yet',
		noCategoriesSub: 'Add a category above before creating kitchen items.',
		rename: 'Rename',
		save: 'Save',
		saving: 'Saving...',
		deleteBtn: 'Delete',
		deleting: 'Deleting...',
		cannotDeleteUsedCategory: 'Move or delete items in this category first'
	}
} as const;

export type TranslationKey = keyof typeof translations.en;

export function t(_locale: Locale, key: TranslationKey): string {
	return translations.en[key];
}

export function formatUnit(
	unit: string,
	_locale?: Locale,
	mode: 'short' | 'full' = 'short'
): string {
	const map = UNIT_LABELS.en;
	if (unit in map) {
		return map[unit as ProductUnit][mode];
	}
	return unit;
}

export function formatReason(reason: string, _locale?: Locale): string {
	const map = REASON_LABELS.en;
	if (reason in map) {
		return map[reason as MovementReason];
	}
	return reason.replace(/_/g, ' ');
}

export function formatCategoryName(name: string | null | undefined, _locale?: Locale): string {
	return name || 'Other';
}

export function getCategoryIconKey(name: string | null | undefined): CategoryIconKey {
	if (!name) return 'other';
	if (name in CATEGORY_ICONS) {
		return CATEGORY_ICONS[name];
	}
	const lower = name.toLowerCase();
	if (lower.includes('rice') || lower.includes('grain') || lower.includes('flour')) return 'rice';
	if (lower.includes('spice') || lower.includes('masala')) return 'spices';
	if (lower.includes('oil') || lower.includes('coco') || lower.includes('ghee')) return 'oil';
	if (lower.includes('fish') || lower.includes('meat') || lower.includes('chicken')) return 'meat';
	if (lower.includes('veg') || lower.includes('green') || lower.includes('fruit')) return 'veg';
	if (lower.includes('dairy') || lower.includes('milk') || lower.includes('egg')) return 'dairy';
	if (
		lower.includes('bev') ||
		lower.includes('tea') ||
		lower.includes('coffee') ||
		lower.includes('drink')
	)
		return 'bev';
	if (lower.includes('clean') || lower.includes('gas') || lower.includes('fuel')) return 'cleaning';
	if (lower.includes('pack') || lower.includes('leaf') || lower.includes('box')) return 'packaging';
	return 'other';
}

export function friendlyError(raw: string | null | undefined, _locale?: Locale): string {
	if (!raw) return '';
	const msg = raw.toLowerCase();

	if (msg.includes('invalid email or password') || msg.includes('invalid login')) {
		return 'Wrong email or password. Please check and try again.';
	}
	if (msg.includes('not enough stock') || msg.includes('insufficient stock')) {
		return 'Not enough left in store to take out that much.';
	}
	if (msg.includes('archived item') || msg.includes('archived product')) {
		return 'This item is archived. Restore it before changing stock.';
	}
	if (msg.includes('cannot delete category') || msg.includes('still use it')) {
		return 'Remove or move items in this category before deleting it.';
	}
	if (msg.includes('network') || msg.includes('fetch')) {
		return 'Weak or no internet connection. Please try again in a moment.';
	}
	return raw;
}
