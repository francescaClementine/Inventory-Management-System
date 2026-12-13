import type { ProductUnit } from '#lib/schemas/product';
import type { MovementReason } from '#lib/schemas/stock';

export type Locale = 'en' | 'ml';

export type CategoryIconKey =
	| 'rice'
	| 'spices'
	| 'oil'
	| 'meat'
	| 'veg'
	| 'dairy'
	| 'bev'
	| 'cleaning'
	| 'packaging'
	| 'other';

const CATEGORY_TRANSLATIONS: Record<string, { ml: string; icon: CategoryIconKey }> = {
	'Rice and Grains': { ml: 'അരിയും ധാന്യങ്ങളും', icon: 'rice' },
	Spices: { ml: 'സുഗന്ധവ്യഞ്ജനങ്ങൾ', icon: 'spices' },
	'Oil and Coconut': { ml: 'എണ്ണയും തേങ്ങയും', icon: 'oil' },
	'Fish and Meat': { ml: 'മത്സ്യവും മാംസവും', icon: 'meat' },
	'Vegetables and Greens': { ml: 'പച്ചക്കറികളും ഇലകളും', icon: 'veg' },
	'Dairy and Eggs': { ml: 'പാലും മുട്ടയും', icon: 'dairy' },
	Beverages: { ml: 'ചായയും കാപ്പിയും പാനീയങ്ങളും', icon: 'bev' },
	'Cleaning and Gas': { ml: 'ക്ലീനിംഗും ഗ്യാസും', icon: 'cleaning' },
	Packaging: { ml: 'പാക്കിംഗ് സാധനങ്ങൾ', icon: 'packaging' }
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
	},
	ml: {
		kg: { short: 'കി.ഗ്രാം', full: 'കിലോഗ്രാം (kg)' },
		g: { short: 'ഗ്രാം', full: 'ഗ്രാം (g)' },
		litre: { short: 'ലിറ്റർ', full: 'ലിറ്റർ (litre)' },
		ml: { short: 'മി.ലി', full: 'മില്ലി ലിറ്റർ (ml)' },
		pcs: { short: 'എണ്ണം', full: 'എണ്ണം (pcs)' },
		dozen: { short: 'ഡസൻ', full: 'ഡസൻ (dozen)' },
		packet: { short: 'പാക്കറ്റ്', full: 'പാക്കറ്റ് (packet)' },
		bunch: { short: 'കെട്ട്', full: 'കെട്ട് (bunch)' }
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
	},
	ml: {
		purchase: 'വാങ്ങിയത്',
		used_in_kitchen: 'അടുക്കളയിൽ ഉപയോഗിച്ചു',
		wasted: 'പാഴായി പോയത്',
		returned_to_supplier: 'കടയിൽ തിരികെ നൽകി',
		staff_food: 'സ്റ്റാഫ് ഭക്ഷണം',
		adjustment: 'കണക്ക് തിരുത്തൽ'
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
		noVarianceSub: 'When staff save a Closing count with differences, daily and item variance will show here.',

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
	},
	ml: {
		appName: 'അടുക്കള സ്റ്റോക്ക്',
		skipToContent: 'പ്രധാന ഭാഗത്തേക്ക് പോവുക',
		owner: 'ഉടമ',
		staff: 'സ്റ്റാഫ്',
		logOut: 'പുറത്തിറങ്ങുക',
		navDashboard: 'ഹോം',
		navItems: 'സാധനങ്ങൾ',
		navStockIn: 'സ്റ്റോക്ക് വന്നു',
		navStockOut: 'ഉപയോഗിച്ചത്',
		navClosing: 'ക്ലോസിംഗ് കണക്ക്',
		navHistory: 'കണക്കുകൾ',
		navReports: 'റിപ്പോർട്ട്',
		navSettings: 'സെറ്റിംഗ്സ്',

		// Login
		loginSubtitle: 'സ്റ്റോക്കും അടുക്കള ഉപയോഗവും വാങ്ങാനുള്ളവയും നോക്കാൻ ലോഗിൻ ചെയ്യുക.',
		email: 'ഇമെയിൽ',
		password: 'പാസ്‌വേഡ്',
		signIn: 'ലോഗിൻ ചെയ്യുക',
		signingIn: 'ലോഗിൻ ചെയ്യുന്നു...',
		quickDemoLogin: 'വേഗത്തിൽ ഡെമോ തുറക്കുക',
		ownerDemo: 'ഉടമ ഡെമോ (Owner)',
		staffDemo: 'സ്റ്റാഫ് ഡെമോ (Staff)',
		ownerDemoFilled: 'ഉടമയുടെ വിവരങ്ങൾ ചേർത്തു — മുകളിലെ ലോഗിൻ ബട്ടൺ അമർത്തുക.',
		staffDemoFilled: 'സ്റ്റാഫിന്റെ വിവരങ്ങൾ ചേർത്തു — മുകളിലെ ലോഗിൻ ബട്ടൺ അമർത്തുക.',

		// Dashboard
		welcomeTitle: 'കേരള അടുക്കള സ്റ്റോക്കിലേക്ക് സ്വാഗതം',
		welcomeBodyOwner:
			'താഴെയുള്ള 3 വലിയ ബട്ടണുകൾ വഴി വന്ന സാധനങ്ങളും ഉപയോഗിച്ചതും വാങ്ങാനുള്ളവയും എളുപ്പത്തിൽ നോക്കാം. സെറ്റിംഗ്സിൽ നിന്ന് ഡെമോ വിവരങ്ങൾ പുതുക്കാം.',
		welcomeBodyStaff:
			'താഴെയുള്ള 3 വലിയ ബട്ടണുകൾ വഴി വാങ്ങിയ സാധനങ്ങൾ ചേർക്കാനും ഉപയോഗിച്ചത് കുറയ്ക്കാനും വാങ്ങാനുള്ള ലിസ്റ്റ് കാണാനും സാധിക്കും.',
		gotIt: 'മനസ്സിലായി',
		btnStockCameIn: 'സാധനം വന്നു',
		btnStockCameInSub: 'വാങ്ങിയതോ കടയിൽ നിന്നെത്തിയതോ',
		btnUsedWasted: 'ഉപയോഗിച്ചു / കളഞ്ഞു',
		btnUsedWastedSub: 'പാചകം, കേടായത്, സ്റ്റാഫ് ഭക്ഷണം',
		btnWhatToBuy: 'വാങ്ങാനുള്ളവ',
		btnWhatToBuySub: 'തീരാറായ സാധനങ്ങളുടെ ലിസ്റ്റ്',
		totalItems: 'ആകെ സാധനങ്ങൾ',
		activeStoreItems: 'സ്റ്റോറിലുള്ള സാധനങ്ങൾ',
		totalStockValue: 'ആകെ സ്റ്റോക്ക് മൂല്യം',
		basedOnPricePaid: 'വാങ്ങിയ വില അനുസരിച്ച്',
		lowStockItems: 'തീരാറായവ',
		atOrBelowAlert: 'വാങ്ങേണ്ട അളവിലെത്തിയത്',
		usedOutToday: 'ഇന്ന് ഉപയോഗിച്ചത്',
		unitsTakenToday: 'ഇന്ന് എടുത്ത ആകെ അളവ്',
		last7DaysTitle: 'കഴിഞ്ഞ 7 ദിവസത്തെ കണക്ക്',
		last7DaysSub: 'ദിവസേന വന്നതും ഉപയോഗിച്ചതും',
		noActivity7d: 'കഴിഞ്ഞ 7 ദിവസത്തിൽ കണക്കുകളൊന്നുമില്ല',
		chartIn: 'വന്നത്',
		chartOut: 'ഉപയോഗിച്ചത്',
		lowStockAlertsTitle: 'ഉടൻ വാങ്ങേണ്ട സാധനങ്ങൾ',
		lowStockAlertsSub: 'വാങ്ങിയാൽ ഉടൻ ചേർക്കുക',
		allStockHealthy: 'എല്ലാ സാധനങ്ങളും ആവശ്യത്തിനുണ്ട്',
		noLowStockItems: 'ഇപ്പോൾ തീരാറായ സാധനങ്ങൾ ഒന്നുമില്ല.',
		outOfStock: 'തീർന്നു',
		lowStock: 'കുറവാണ്',
		alertAtLabel: 'പരിധി',
		emptyStoreTitle: 'സ്റ്റോറിൽ സാധനങ്ങളൊന്നുമില്ല',
		emptyStoreOwner: 'ആദ്യം വിഭാഗങ്ങൾ ഉണ്ടാക്കി അടുക്കള സാധനങ്ങൾ ചേർക്കുക.',
		emptyStoreStaff: 'ഉടമ സാധനങ്ങൾ ചേർത്താൽ ഇവിടെ കാണാം.',
		manageCategories: 'വിഭാഗങ്ങൾ മാറ്റുക',
		addItem: '+ സാധനം ചേർക്കുക',
		viewItems: 'സാധനങ്ങൾ കാണുക',

		// Items list & form
		itemsTitle: 'സാധനങ്ങൾ',
		itemSingular: 'സാധനം',
		itemPlural: 'സാധനങ്ങൾ',
		foundSuffix: 'കണ്ടെത്തി',
		searchItemsPlaceholder: 'സാധനത്തിന്റെ പേര് തിരയുക...',
		allCategories: 'എല്ലാ വിഭാഗങ്ങളും',
		showArchived: 'പഴയവയും കാണിക്കുക',
		search: 'തിരയുക',
		reset: 'പുതുക്കുക',
		clearFilters: 'ഫിൽട്ടർ മാറ്റുക',
		noItemsMatchTitle: 'തിരയുന്ന സാധനം കണ്ടെത്താനായില്ല',
		noItemsMatchSub: 'മറ്റൊരു പേര് നോക്കുക അല്ലെങ്കിൽ "എല്ലാ വിഭാഗങ്ങളും" തിരഞ്ഞെടുക്കുക.',
		noItemsYetTitle: 'സാധനങ്ങളൊന്നും ചേർത്തിട്ടില്ല',
		noItemsYetOwner: 'തുടങ്ങുന്നതിനായി ആദ്യത്തെ അടുക്കള സാധനം ചേർക്കുക.',
		noItemsYetStaff: 'ഉടമ സാധനങ്ങൾ ചേർത്ത ശേഷം ഇവിടെ കാണാം.',
		colItem: 'സാധനം',
		colCategory: 'വിഭാഗം',
		colPriceUnit: 'വില / യൂണിറ്റ്',
		colStock: 'ബാക്കിയുള്ളത്',
		colActions: 'മാറ്റങ്ങൾ',
		archivedBadge: 'നീക്കിയത്',
		edit: 'തിരുത്തുക',
		archive: 'നീക്കുക',
		restore: 'തിരികെ എടുക്കുക',
		restoring: 'തിരികെ എടുക്കുന്നു...',
		previous: 'മുൻപത്തേത്',
		next: 'അടുത്തത്',
		pageOf: 'പേജ്',
		ofWord: '/',
		archiveDialogTitle: 'ഈ സാധനം ലിസ്റ്റിൽ നിന്ന് മാറ്റണോ?',
		archiveDialogDesc:
			'സജീവ ലിസ്റ്റിൽ നിന്ന് മാറും. പഴയ കണക്കുകൾ സുരക്ഷിതമായിരിക്കും, എപ്പോൾ വേണമെങ്കിലും തിരികെ എടുക്കാം.',
		cancel: 'വേണ്ട',
		working: 'ചെയ്യുന്നു...',
		addItemHeading: 'പുതിയ സാധനം ചേർക്കുക',
		addItemSub: 'അടുക്കളയിലേക്കോ സ്റ്റോറിലേക്കോ പുതിയ സാധനം ചേർക്കുക.',
		editItemHeading: 'സാധനം തിരുത്തുക',
		backToItems: '← സാധനങ്ങളിലേക്ക്',
		currentStockNote: 'ഇപ്പോൾ ഉള്ളത് (സ്റ്റോക്ക് വന്നു / ഉപയോഗിച്ചത് വഴി മാത്രം മാറും)',
		itemNameLabel: 'സാധനത്തിന്റെ പേര്',
		itemNamePlaceholder: 'ഉദാ: പാലക്കാടൻ മട്ട അരി',
		categoryLabel: 'വിഭാഗം',
		noCategoriesYetOption: 'വിഭാഗങ്ങളില്ല — ആദ്യം ഒരെണ്ണം ചേർക്കുക',
		selectCategoryOption: 'വിഭാഗം തിരഞ്ഞെടുക്കുക',
		unitLabel: 'അളവ് (യൂണിറ്റ്)',
		pricePaidLabel: 'ഒരു യൂണിറ്റിന് വാങ്ങിയ വില (₹)',
		pricePaidHint: 'നിർബന്ധമില്ല — ആകെ സ്റ്റോക്ക് വില കണക്കാക്കാൻ സഹായിക്കും.',
		lowStockAlertLabel: 'എത്രയാകുമ്പോൾ മുന്നറിയിപ്പ് വേണം?',
		lowStockAlertHint: 'സ്റ്റോക്ക് ഇതിലും കുറയുമ്പോൾ "വാങ്ങാനുള്ളവ" ലിസ്റ്റിൽ കാണിക്കും.',
		supplierLabel: 'കട / വിതരണക്കാരൻ',
		optionalTag: '(നിർബന്ധമില്ല)',
		supplierPlaceholder: 'ഉദാ: ചാല പച്ചക്കറി മാർക്കറ്റ്',
		photoLabel: 'ഫോട്ടോ',
		photoHint: '(നിർബന്ധമില്ല, പരമാവധി 5 MB)',
		removePhoto: 'ഇപ്പോഴത്തെ ഫോട്ടോ നീക്കുക',
		creatingItem: 'ചേർക്കുന്നു...',
		savingItem: 'സേവ് ചെയ്യുന്നു...',
		createItemBtn: 'സാധനം ചേർക്കുക',
		saveChangesBtn: 'മാറ്റങ്ങൾ സേവ് ചെയ്യുക',
		noCategoriesBannerTitle: 'ആദ്യം ഒരു വിഭാഗം ചേർക്കുക',
		noCategoriesBannerBody: 'സാധനങ്ങൾ ചേർക്കുന്നതിന് മുമ്പ് അരി, മസാല, പച്ചക്കറി പോലുള്ള വിഭാഗം വേണം.',

		// Stock In & Stock Out & Picker
		stockInTitle: 'സാധനം വന്നു',
		stockInSub: 'സാധനം തിരഞ്ഞെടുത്ത് അളവ് നൽകി സേവ് അമർത്തുക.',
		stockOutTitle: 'ഉപയോഗിച്ചു / കളഞ്ഞു',
		stockOutSub: 'സാധനം തിരഞ്ഞെടുത്ത് എടുത്ത അളവും കാരണവും നൽകുക.',
		historyBtn: 'കണക്കുകൾ',
		noActiveItemsTitle: 'സജീവ സാധനങ്ങൾ ഒന്നുമില്ല',
		noActiveItemsInSub: 'സ്റ്റോക്ക് ചേർക്കുന്നതിനു മുമ്പ് സാധനങ്ങൾ ചേർക്കുക.',
		noActiveItemsOutSub: 'ഉപയോഗം കുറയ്ക്കുന്നതിനു മുമ്പ് സാധനങ്ങൾ ചേർക്കുക.',
		goToItems: 'സാധനങ്ങളിലേക്ക് പോകുക',
		pickItemLabel: 'ഏത് സാധനം?',
		tapToSearchItem: 'സാധനത്തിന്റെ പേര് ഇവിടെ തിരയുക...',
		changeBtn: 'മാറ്റുക',
		inStoreLabel: 'ബാക്കി',
		noMatchingItems: 'ചേരുന്ന സാധനങ്ങൾ കണ്ടെത്താനായില്ല.',
		qtyAddedLabel: 'എത്ര അളവ് വന്നു?',
		qtyOutLabel: 'എത്ര അളവ് എടുത്തു?',
		decreaseQty: 'അളവ് കുറയ്ക്കുക',
		increaseQty: 'അളവ് കൂട്ടുക',
		reasonLabel: 'കാരണം എന്താണ്?',
		supplierShopPlaceholder: 'ഉദാ: കാലടി റൈസ് മിൽ',
		noteLabel: 'കുറിപ്പ്',
		noteInPlaceholder: 'ബിൽ നമ്പർ അല്ലെങ്കിൽ ചെറിയ കുറിപ്പ്',
		noteOutPlaceholder: 'ഉദാ: ഉച്ചഭക്ഷണം, ചീത്തയായി, സ്റ്റാഫ് ചായ',
		savingStockIn: 'സേവ് ചെയ്യുന്നു...',
		saveStockInBtn: 'വന്ന സ്റ്റോക്ക് സേവ് ചെയ്യുക',
		savingStockOut: 'സേവ് ചെയ്യുന്നു...',
		saveStockOutBtn: 'ഉപയോഗം സേവ് ചെയ്യുക',
		outOfStockWarn: 'ഇത് സ്റ്റോക്കിൽ തീർന്നിരിക്കുന്നു. ആദ്യം സാധനം വന്നതായി ചേർക്കുക.',
		addStockNowBtn: '+ സ്റ്റോക്ക് ചേർക്കുക',
		notEnoughWarnPrefix: 'സ്റ്റോക്കിൽ',
		notEnoughWarnSuffix: 'മാത്രമേ ബാക്കിയുള്ളൂ — അതിലും കൂടുതൽ എടുക്കാൻ കഴിയില്ല.',
		toastStockInAdded: 'ചേർത്തു:',
		toastStockNow: 'ഇപ്പോൾ സ്റ്റോക്കിലുണ്ട്',
		toastStockOutSaved: 'കുറച്ചു:',
		toastStockLeft: 'ബാക്കി',
		toastDismiss: 'അടയ്ക്കുക',

		// History
		historyTitle: 'സ്റ്റോക്ക് കണക്കുകൾ',
		entrySingular: 'കണക്ക്',
		entryPlural: 'കണക്കുകൾ',
		entriesRecorded: 'രേഖപ്പെടുത്തി',
		allItems: 'എല്ലാ സാധനങ്ങളും',
		allTypes: 'എല്ലാം',
		typeIn: 'വന്നത്',
		typeOut: 'ഉപയോഗിച്ചത്',
		fromDate: 'മുതൽ',
		toDate: 'വരെ',
		filterBtn: 'തിരയുക',
		noHistoryFilteredTitle: 'ഈ തിരയലിൽ കണക്കുകളൊന്നുമില്ല',
		noHistoryFilteredSub: 'ഫിൽട്ടറുകൾ മാറ്റിയോ കൂടുതൽ ദിവസങ്ങൾ തിരഞ്ഞെടുത്തോ നോക്കുക.',
		noHistoryYetTitle: 'ഇതുവരെ കണക്കുകളൊന്നുമില്ല',
		noHistoryYetSub: 'സ്റ്റോക്ക് ചേർക്കുകയോ ഉപയോഗിക്കുകയോ ചെയ്യുമ്പോൾ ഇവിടെ കാണാം.',
		colDate: 'തീയതി',
		colType: 'തരം',
		colQty: 'അളവ്',
		colReason: 'കാരണം',
		colSupplierNote: 'കട / കുറിപ്പ്',
		colBy: 'രേഖപ്പെടുത്തിയത്',
		byWord: 'ചേർത്തത്:',

		// Reports
		reportsTitle: 'റിപ്പോർട്ടുകൾ',
		reportsSub: 'സ്റ്റോക്ക് മൂല്യം, വാങ്ങാനുള്ളവ, അടുക്കള ഉപയോഗം എന്നിവ കാണുക.',
		exportCsv: 'CSV ഡൗൺലോഡ്',
		printPdf: 'പ്രിന്റ് / PDF',
		tabCurrentStock: 'ഇപ്പോഴത്തെ സ്റ്റോക്ക്',
		tabLowStock: 'വാങ്ങാനുള്ളവ',
		tabMovements: 'ഉപയോഗവും കൂടുതൽ പോയവയും',
		presetsLabel: 'പെട്ടെന്നുള്ള തീയതി:',
		presetToday: 'ഇന്ന്',
		preset7d: '7 ദിവസം',
		preset30d: '30 ദിവസം',
		presetMonth: 'ഈ മാസം',
		applyBtn: 'കാണിക്കുക',
		noReportItemsTitle: 'കാണിക്കാൻ സാധനങ്ങളൊന്നുമില്ല',
		noReportItemsSub: 'റിപ്പോർട്ട് കാണുന്നതിന് ആദ്യം സാധനങ്ങൾ ചേർക്കുക.',
		colUnit: 'യൂണിറ്റ്',
		colStockValue: 'ആകെ വില',
		totalLabel: 'ആകെ',
		noBuyItemsTitle: 'ഇപ്പോൾ ഒന്നും വാങ്ങേണ്ടതില്ല',
		noBuyItemsSub: 'എല്ലാ സാധനങ്ങളും ആവശ്യത്തിന് സ്റ്റോക്കിലുണ്ട്.',
		colAlertAt: 'പരിധി',
		colShortBy: 'വാങ്ങേണ്ട അളവ്',
		summaryEntries: 'ആകെ എൻട്രികൾ',
		summaryTotalIn: 'ആകെ വന്നത്',
		summaryTotalOut: 'ആകെ ഉപയോഗിച്ചത്',
		top10Title: 'കൂടുതൽ ഉപയോഗിച്ച 10 സാധനങ്ങൾ',
		top10Sub: 'അടുക്കളയിൽ ഏറ്റവും കൂടുതൽ എടുത്തവ',
		exportTop10Csv: 'Top 10 CSV',
		noOutInRange: 'ഈ ദിവസങ്ങളിൽ ഉപയോഗിച്ച കണക്കുകളില്ല.',
		colTotalUsed: 'ആകെ ഉപയോഗിച്ചത്',
		colEntries: 'തവണകൾ',
		noEntriesRangeTitle: 'ഈ തീയതികളിൽ കണക്കുകളൊന്നുമില്ല',
		noEntriesRangeSub: 'മറ്റൊരു തീയതിയോ വിഭാഗമോ തിരഞ്ഞെടുക്കുക.',

		// Perishables, Batches & Wastage
		useBeforeLabel: 'ഉപയോഗിക്കേണ്ട അവസാന തീയതി',
		useBeforeClear: 'തീയതി വേണ്ട',
		useBeforeToday: 'ഇന്ന്',
		useBefore2d: '+2 ദിവസം',
		useBefore7d: '+7 ദിവസം',
		expiringCardTitle: '2 ദിവസത്തിനുള്ളിൽ കേടാകുന്നവ',
		expiringCardSub: 'ഉടൻ ഉപയോഗിക്കേണ്ടതോ തീയതി കഴിഞ്ഞതോ',
		expiringListTitle: '2 ദിവസത്തിനുള്ളിൽ തീരേണ്ടവ',
		expiringListSub: 'പഴയ സ്റ്റോക്ക് ആദ്യം ഉപയോഗിക്കുക അല്ലെങ്കിൽ കളയുക',
		noExpiringItems: 'അടുത്ത 2 ദിവസത്തിൽ കേടാകുന്നവയില്ല',
		noExpiringSub: 'തീയതിയുള്ള സാധനങ്ങളെല്ലാം നല്ലതാണ്.',
		expiredBadge: 'തീയതി കഴിഞ്ഞു',
		expiresTodayBadge: 'ഇന്ന് തീരണം',
		expiresTomorrowBadge: 'നാളെ വരെ',
		expiresIn2dBadge: '2 ദിവസത്തിനുള്ളിൽ',
		useFirstBtn: 'ഉപയോഗിക്കുക',
		oldestBatchesTitle: 'ആദ്യം എടുക്കേണ്ട പഴയ സ്റ്റോക്ക്',
		batchUseBefore: 'അവസാന തീയതി',
		batchNoExpiry: 'അവസാന തീയതിയില്ല',
		batchReceived: 'വന്നത്',
		tabWastage: 'പാഴായത്',
		preset6m: '6 മാസം',
		wastageSummaryTitle: 'പാഴായതിന്റെ ആകെ വില',
		wastageByMonthTitle: 'മാസം തിരിച്ചുള്ള നഷ്ടം',
		wastageByMonthSub: 'ഓരോ മാസവും പാഴായ അളവും വിലയും',
		wastageByItemTitle: 'സാധനം തിരിച്ചുള്ള നഷ്ടം',
		wastageByItemSub: 'കൂടുതൽ നഷ്ടമുണ്ടായവ മുകളിൽ',
		colMonth: 'മാസം',
		colQtyWasted: 'പാഴായ അളവ്',
		colValueWasted: 'നഷ്ടമായ തുക',
		noWastageTitle: 'പാഴായ സാധനങ്ങൾ രേഖപ്പെടുത്തിയിട്ടില്ല',
		noWastageSub: 'ഈ ദിവസങ്ങളിൽ "പാഴായി പോയത്" എന്ന് രേഖപ്പെടുത്തിയിട്ടില്ല.',
		toastUseBefore: 'അവസാന തീയതി',

		// Closing count & Variance
		closingTitle: 'ക്ലോസിംഗ് കണക്ക്',
		closingSub: 'ദിവസം അവസാനിക്കുമ്പോൾ സ്റ്റോറിൽ ബാക്കിയുള്ളത് നേരിട്ട് നോക്കി ചേർക്കുക. മാറ്റമില്ലാത്തവ ഒഴിച്ചിടാം.',
		closingCategoryJump: 'വിഭാഗം തിരഞ്ഞെടുക്കുക',
		closingSystemStock: 'കണക്കിലുള്ളത്',
		closingPhysicalLabel: 'നേരിട്ടുള്ള അളവ്',
		closingMissing: 'കുറവ്',
		closingExtra: 'കൂടുതൽ',
		closingMatches: 'ശരിയാണ്',
		closingSameBtn: 'ശരി',
		closingSaveBtn: 'ക്ലോസിംഗ് കണക്ക് സേവ് ചെയ്യുക',
		closingSavingBtn: 'സേവ് ചെയ്യുന്നു...',
		closingChangedCount: 'മാറ്റങ്ങൾ',
		closingSummaryTitle: 'ക്ലോസിംഗ് കണക്ക് സേവ് ചെയ്തു',
		closingSummaryEmpty: 'സ്റ്റോക്കിൽ വ്യത്യാസമൊന്നുമില്ല — ഒന്നും മാറ്റേണ്ടതില്ല.',
		closingPartialWarn: 'ചില സാധനങ്ങൾ അപ്‌ഡേറ്റ് ചെയ്യാനായില്ല:',
		closingWasLabel: 'മുമ്പ്',
		closingCountedLabel: 'എണ്ണിയത്',
		tabVariance: 'സ്റ്റോക്ക് വ്യത്യാസം',
		varianceByDayTitle: 'ദിവസം തിരിച്ചുള്ള വ്യത്യാസം',
		varianceByDaySub: 'ക്ലോസിംഗ് കണക്കിൽ കണ്ടെത്തിയ കുറവും കൂടുതലും',
		varianceByItemTitle: 'സാധനം തിരിച്ചുള്ള വ്യത്യാസം',
		varianceByItemSub: 'കൂടുതൽ വ്യത്യാസം വന്ന സാധനങ്ങൾ',
		varianceNetLossTitle: 'ആകെ വ്യത്യാസ തുക',
		varianceMissingEntries: 'കുറവ് വന്നവ',
		varianceExtraEntries: 'കൂടുതൽ വന്നവ',
		colVarianceDay: 'ദിവസം',
		colChecks: 'തിരുത്തലുകൾ',
		colNetVariance: 'ആകെ വ്യത്യാസം',
		colStatus: 'സൂചന',
		varianceShortage: 'കുറവ്',
		varianceSurplus: 'കൂടുതൽ',
		varianceBalanced: 'സമം',
		noVarianceTitle: 'സ്റ്റോക്ക് വ്യത്യാസങ്ങളൊന്നുമില്ല',
		noVarianceSub: 'ക്ലോസിംഗ് കണക്കിൽ വ്യത്യാസങ്ങൾ സേവ് ചെയ്യുമ്പോൾ ഇവിടെ റിപ്പോർട്ട് കാണാം.',

		// Settings & Categories
		settingsTitle: 'സെറ്റിംഗ്സ്',
		settingsSub: 'ഉടമയ്ക്കുള്ള നിയന്ത്രണങ്ങളും ഡെമോ പുതുക്കലും.',
		itemCategoriesTitle: 'സാധനങ്ങളുടെ വിഭാഗങ്ങൾ',
		itemCategoriesSub: 'അടുക്കള സാധനങ്ങളുടെ വിഭാഗങ്ങൾ ചേർക്കുകയോ തിരുത്തുകയോ ചെയ്യുക.',
		resetDemoTitle: 'ഡെമോ വിവരങ്ങൾ പുതുക്കുക',
		resetDemoDesc:
			'ഇപ്പോഴത്തെ വിവരങ്ങൾ മാറ്റി 54 കേരള റെസ്റ്റോറന്റ് സാധനങ്ങളുടെ ഡെമോ ഡാറ്റ തിരികെ കൊണ്ടുവരും.',
		resetDemoBtn: 'ഡെമോ പുതുക്കുക',
		resettingDemo: 'പുതുക്കുന്നു...',
		resetConfirmTitle: 'ഡെമോ വിവരങ്ങൾ പുതുക്കണോ?',
		resetConfirmDesc:
			'ഇപ്പോഴത്തെ എല്ലാ സാധനങ്ങളും കണക്കുകളും മാറ്റി പുതിയ കേരള റെസ്റ്റോറന്റ് ഡെമോ ലിസ്റ്റ് വരും. ലോഗിനുകൾ മാറില്ല.',
		categoriesTitle: 'വിഭാഗങ്ങൾ',
		categoriesSub: 'ഐക്കണുകളോടെ സാധനങ്ങളുടെ വിഭാഗങ്ങൾ കൈകാര്യം ചെയ്യുക.',
		addCategoryLabel: 'പുതിയ വിഭാഗം ചേർക്കുക',
		addCategoryPlaceholder: 'ഉദാ: അരിയും ധാന്യങ്ങളും, മസാല, മീനും ഇറച്ചിയും',
		addCategoryBtn: 'വിഭാഗം ചേർക്കുക',
		addingCategory: 'ചേർക്കുന്നു...',
		noCategoriesTitle: 'വിഭാഗങ്ങളൊന്നുമില്ല',
		noCategoriesSub: 'സാധനങ്ങൾ ചേർക്കുന്നതിന് മുമ്പ് മുകളിൽ ഒരു വിഭാഗം ചേർക്കുക.',
		rename: 'പേര് മാറ്റുക',
		save: 'സേവ്',
		saving: 'സേവ് ചെയ്യുന്നു...',
		deleteBtn: 'നീക്കുക',
		deleting: 'നീക്കുന്നു...',
		cannotDeleteUsedCategory: 'ഈ വിഭാഗത്തിലെ സാധനങ്ങൾ മാറ്റിയ ശേഷം മാത്രം നീക്കുക'
	}
} as const;

export type TranslationKey = keyof typeof translations.en;

export function t(locale: Locale, key: TranslationKey): string {
	return translations[locale]?.[key] ?? translations.en[key];
}

export function formatUnit(unit: string, locale: Locale, mode: 'short' | 'full' = 'short'): string {
	const map = UNIT_LABELS[locale] ?? UNIT_LABELS.en;
	if (unit in map) {
		return map[unit as ProductUnit][mode];
	}
	return unit;
}

export function formatReason(reason: string, locale: Locale): string {
	const map = REASON_LABELS[locale] ?? REASON_LABELS.en;
	if (reason in map) {
		return map[reason as MovementReason];
	}
	return reason.replace(/_/g, ' ');
}

export function formatCategoryName(name: string | null | undefined, locale: Locale): string {
	if (!name) return locale === 'ml' ? 'മറ്റുള്ളവ' : 'Other';
	if (locale === 'ml' && name in CATEGORY_TRANSLATIONS) {
		return CATEGORY_TRANSLATIONS[name].ml;
	}
	return name;
}

export function getCategoryIconKey(name: string | null | undefined): CategoryIconKey {
	if (!name) return 'other';
	if (name in CATEGORY_TRANSLATIONS) {
		return CATEGORY_TRANSLATIONS[name].icon;
	}
	const lower = name.toLowerCase();
	if (lower.includes('rice') || lower.includes('grain') || lower.includes('flour')) return 'rice';
	if (lower.includes('spice') || lower.includes('masala')) return 'spices';
	if (lower.includes('oil') || lower.includes('coco') || lower.includes('ghee')) return 'oil';
	if (lower.includes('fish') || lower.includes('meat') || lower.includes('chicken')) return 'meat';
	if (lower.includes('veg') || lower.includes('green') || lower.includes('fruit')) return 'veg';
	if (lower.includes('dairy') || lower.includes('milk') || lower.includes('egg')) return 'dairy';
	if (lower.includes('bev') || lower.includes('tea') || lower.includes('coffee') || lower.includes('drink'))
		return 'bev';
	if (lower.includes('clean') || lower.includes('gas') || lower.includes('fuel')) return 'cleaning';
	if (lower.includes('pack') || lower.includes('leaf') || lower.includes('box')) return 'packaging';
	return 'other';
}

export function friendlyError(raw: string | null | undefined, locale: Locale): string {
	if (!raw) return '';
	const msg = raw.toLowerCase();

	if (locale === 'ml') {
		if (msg.includes('invalid email or password') || msg.includes('invalid login')) {
			return 'ഇമെയിലോ പാസ്‌വേഡോ ശരിയല്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.';
		}
		if (msg.includes('not enough stock') || msg.includes('insufficient stock')) {
			return 'അത്രയും അളവ് എടുക്കാൻ സ്റ്റോക്കിൽ ബാക്കിയില്ല.';
		}
		if (msg.includes('archived item') || msg.includes('archived product')) {
			return 'നീക്കം ചെയ്ത സാധനത്തിൽ മാറ്റം വരുത്താനാകില്ല. ആദ്യം തിരികെ എടുക്കുക.';
		}
		if (msg.includes('already exists')) {
			return 'ഇതേ പേര് ഇതിനകം നിലവിലുണ്ട്.';
		}
		if (msg.includes('cannot delete category') || msg.includes('still use it')) {
			return 'ഈ വിഭാഗത്തിൽ സാധനങ്ങളുണ്ട്. അവ മാറ്റിയ ശേഷം മാത്രം നീക്കുക.';
		}
		if (msg.includes('network') || msg.includes('fetch')) {
			return 'ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിച്ചിട്ട് വീണ്ടും ശ്രമിക്കുക.';
		}
		if (msg.includes('please check the highlighted') || msg.includes('please fix')) {
			return 'ചുവപ്പ് കാണിച്ച ഭാഗങ്ങൾ ദയവായി ശരിയാക്കുക.';
		}
		if (msg.includes('quantity must be greater than 0')) {
			return 'അളവ് പൂജ്യത്തേക്കാൾ കൂടുതലായിരിക്കണം.';
		}
		if (msg.includes('please select an item')) {
			return 'ദയവായി ഒരു സാധനം തിരഞ്ഞെടുക്കുക.';
		}
		return raw;
	}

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
