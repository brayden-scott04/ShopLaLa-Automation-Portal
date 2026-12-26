# Graph Report - LaLaGreen-Automation-Portal  (2026-12-26)

## Corpus Check
- 377 files · ~331,666 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 3065 nodes · 10951 edges · 118 communities (94 shown, 24 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 43 edges (avg confidence: 0.55)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e9c181dc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- calendar.ts
- PPC Top-Up Automation
- Auth & Staff Management
- Package Dependencies (package.json)
- Sponsored Brands Upload - Campaign Data
- shadcn/ui Component Registry Config
- PPC Schedule AI Import
- TypeScript Config
- product-block.tsx
- monday.com Dashboards — Comprehensive Reference
- utils.ts
- Sponsored Brands Bulk XLSX Builder
- Project Docs & External References
- Root Layout
- Root Redirect Page
- ESLint Config
- Next.js Config
- PostCSS Config
- File Icon Asset
- Globe Icon Asset
- Next.js Logo Asset
- Vercel Logo Asset
- Window Icon Asset
- LaLaGreen Automation Portal — Developer Guide
- sp-api.ts
- projects.ts
- page.tsx
- README.md
- AGENTS.md
- client.ts
- Next.js Breaking Changes Notice
- Admin Role Restriction Policy
- portal_session JWT Cookie
- LaLaGreen Automation Portal (Project Overview)
- No Self-Service Signup Policy
- Server Actions {data, error} Return Shape Convention
- Supabase staff Table
- Geist Font (next/font)
- Next.js Documentation
- create-next-app Bootstrapped Project
- Vercel Platform
- build.ts
- projects.ts
- tabs.tsx
- page-header.tsx
- mail.ts
- buildVideoBulk.ts
- skeleton.tsx
- fba-fee-tracker.ts
- product-block.tsx
- fba-fee-calculator.ts
- server.ts
- permissions.ts
- fba-fee-calculator.ts
- getStaffDirectory
- credentials.ts
- session.ts
- page.tsx
- fba-fee-tracker-constants.ts
- page-header.tsx
- nav.ts
- marketplaces.ts
- page.tsx
- build.ts
- dashboard-access-grid.tsx
- marketplaces.ts
- alert-change.tsx
- layout.tsx
- listing-score.ts
- staff-drilldown.tsx
- nav.tsx
- pricing-update.ts
- fba-fee-tracker-view.tsx
- task-form-dialog.tsx
- page-header.tsx
- session.ts
- task-form-dialog.tsx
- page.tsx
- devDependencies
- price-change-plans.ts
- fba-fee-calculator.ts
- restoreMailImpl
- package.json
- nav.tsx
- devDependencies
- vercel.json
- CalendarSummary
- canManageProfiles
- package.json
- session.ts
- canManageProfiles
- listing-table.tsx
- shared.tsx
- staff-drilldown.tsx
- import-templates.ts
- price-list-import.tsx
- marketplaces.ts
- partners.ts
- trends-view.tsx
- permissions.ts
- task-form-dialog.tsx
- chart.tsx
- chart.tsx
- use-persisted-state.ts
- LaLaGreen Automation Portal — Developer Guide
- ppc-marketplace-time.ts
- Auth System
- ppc-top-up-chart.tsx
- sourcing-template.ts
- ppc-daily-cap.ts
- package.json
- sku-grouping.ts
- Navigation & Adding a Page
- page.tsx
- page.tsx
- xlsx
- signedFileUrl
- format.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 322 edges
2. `createServiceClient()` - 267 edges
3. `useT()` - 190 edges
4. `getSession()` - 185 edges
5. `createClient()` - 105 edges
6. `getT()` - 73 edges
7. `requireItemEdit()` - 73 edges
8. `Button()` - 70 edges
9. `useLocale()` - 60 edges
10. `useCanEdit()` - 58 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/search-terms/search-terms-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/search-terms/search-terms-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (118 total, 24 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.09
Nodes (38): GET(), AccessChange, AccessImportDeletion, AccessImportPreview, AccessImportUser, applyStaffAccessImport(), effective(), Plan (+30 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.11
Nodes (28): DOT_STYLE, isStale(), METRIC_LABEL, money(), pct(), PRESETS, relativeTime(), sgtDate() (+20 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.13
Nodes (53): AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), CalendarMember, copyTaskToDates(), createTask(), deleteCalendar() (+45 more)

### Community 3 - "Package Dependencies (package.json)"
Cohesion: 0.04
Nodes (47): dependencies, @anthropic-ai/sdk, @base-ui/react, bcryptjs, class-variance-authority, clsx, date-holidays, @dnd-kit/core (+39 more)

### Community 4 - "Sponsored Brands Upload - Campaign Data"
Cohesion: 0.12
Nodes (20): InlineReply(), InlineReplyHandle, InlineReplyProps, MODES, ReplyDraft, SendResult, splitAddresses(), COLORS (+12 more)

### Community 5 - "shadcn/ui Component Registry Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 6 - "PPC Schedule AI Import"
Cohesion: 0.11
Nodes (23): EXPORT_KINDS, ExportKind, NOT_AN_EXPORT, SyncDeletion, addExportMarker(), ExportMarker, Cell, ENTRIES (+15 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.05
Nodes (32): DirectoryEntry, ChatPanel(), PageHeader(), PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload (+24 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.14
Nodes (24): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, Result, TaskCard() (+16 more)

### Community 10 - "utils.ts"
Cohesion: 0.09
Nodes (38): WorkflowDiagram(), DeleteFileDialog(), StepEditDialog(), TeamEditDialog(), toForm(), UploadDialog(), EditStepButton(), FileList() (+30 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.20
Nodes (16): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), withBoldTitle() (+8 more)

### Community 13 - "Root Layout"
Cohesion: 0.10
Nodes (33): Row, BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, DimsValues, FbaFeeOverview (+25 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.11
Nodes (33): buildRows(), dimsText(), FbaFeeTrackerView(), money(), pct(), relativeTime(), SkuDetail(), TierBadge() (+25 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.07
Nodes (29): Ads Bulk Generator tables, Calendar recurrence (`/others/calendar`), Central Library (`library_requests`, `library_documents`, storage bucket `library`), Company Inbox blocklist (`mail_blocked_senders`), Database (Supabase), Excel upload templates ("Download template"), Export → edit → import ("Export" buttons), FBA Fee Tracker tables (+21 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (34): OrgChartPage(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), TopDialog() (+26 more)

### Community 25 - "projects.ts"
Cohesion: 0.09
Nodes (30): GET(), previewSourcingImport(), fbaTrueDimsAdapter, LIBRARY_ADAPTERS, listingNotesAdapter, CountryChanges, currentSchedule(), ppcDailyCapAdapter (+22 more)

### Community 26 - "page.tsx"
Cohesion: 0.07
Nodes (82): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, UntimedBar(), wrapToDay(), ZoneSelect() (+74 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 29 - "client.ts"
Cohesion: 0.09
Nodes (38): DepartmentSection(), DocumentRow(), requestName(), RequestsSheet(), UploadPreset, PageResourcesButton(), RestoreDialog(), ReviewDialog() (+30 more)

### Community 41 - "build.ts"
Cohesion: 0.14
Nodes (40): LoginPage(), LibraryPage(), LibraryView(), ReviewBody(), approveInternal(), approveLibraryRequest(), backupSource(), cancelLibraryRequest() (+32 more)

### Community 42 - "projects.ts"
Cohesion: 0.14
Nodes (18): IMAGE_KINDS, POST(), emptyQuoteFields(), FILE_KINDS, isQuoteStatus(), isWorkbookName(), parseRefs(), QUOTE_FIELD_COLUMNS (+10 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.09
Nodes (55): BulkForm(), LaunchChecklist(), PhaseCard(), Props, StepRow(), LaunchChecklistView(), average(), LaunchPerformance() (+47 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (59): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+51 more)

### Community 45 - "mail.ts"
Cohesion: 0.10
Nodes (34): GET(), STATUS, cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findSentMailbox(), findTrashMailbox() (+26 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.10
Nodes (48): FactoryForm(), archiveSourcing(), clip(), deleteQuote(), deleteSourcingProduct(), deleteSupplier(), deleteUnusedPhotos(), fileNames() (+40 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.07
Nodes (46): FactoryDialog(), QuoteDialog(), QuoteForm(), WIDE_FIELDS, ExcelBody(), ExcelViewer(), Column, FactoryCard() (+38 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.09
Nodes (36): parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount(), foldKey(), foldListeners, initials() (+28 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.07
Nodes (55): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), applyMasterListSync(), ColumnDetectSchema, ColumnMapping (+47 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.14
Nodes (29): imagesMissing(), Row, ListingCard(), LengthBar(), ListingSheet(), Align, BulletRatio(), Count() (+21 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.07
Nodes (40): Home(), GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout() (+32 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.16
Nodes (25): ManageAccessDialog(), formatDate(), SearchResults(), Section(), toResult(), TaskFormDialog(), WEEKDAY_FULL, WEEKDAY_SHORT (+17 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.16
Nodes (29): CalendarSidebar(), DeleteScopeDialog(), NameCalendarDialog(), UpcomingPanel(), WEEKDAY_INITIALS, YearView(), CalendarPage(), isViewMode() (+21 more)

### Community 56 - "session.ts"
Cohesion: 0.15
Nodes (22): GET(), GET(), POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk (+14 more)

### Community 57 - "page.tsx"
Cohesion: 0.19
Nodes (20): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), requireView() (+12 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.32
Nodes (18): cleanText(), deleteOrgDepartment(), deleteOrgNode(), deleteOrgPerson(), moveOrgDepartment(), moveOrgNode(), personError(), requireEditor() (+10 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.06
Nodes (60): ActionResult, BrandLibraryItem, BrandLibrarySection(), Step, DimsDiff(), Filter, num(), readSyncStarted() (+52 more)

### Community 60 - "nav.ts"
Cohesion: 0.18
Nodes (12): ChangePreview(), IssueLine(), RowLine(), Tab, Value(), formatNumber(), AdapterPlan, CellValue (+4 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.14
Nodes (25): addPriceListSku(), allRangeSkus(), CostRow, getPriceList(), getSkuPriceHistory(), importPriceList(), listSkuPricePlans(), loadStoredRanges() (+17 more)

### Community 62 - "page.tsx"
Cohesion: 0.11
Nodes (36): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), getPriceForSku(), importProductPrices(), listFactories(), listProductPrices() (+28 more)

### Community 63 - "build.ts"
Cohesion: 0.14
Nodes (26): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PriceType, requirePageEdit(), requirePlanAccess() (+18 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.15
Nodes (20): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+12 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.21
Nodes (10): uploadToLibrary(), DocumentRow, Me, RequestRow, StartUploadInput, SubmitInput, AdapterOptions, LibraryDepartment (+2 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.13
Nodes (36): SCOPE_OPTIONS, ACCOUNT_NAMES, markdownComponents, Factory, TargetBanner(), View, SubmitForApprovalDialog(), PingCandidate (+28 more)

### Community 67 - "layout.tsx"
Cohesion: 0.11
Nodes (29): isoDaysAgo(), pct(), relativeTime(), Row, SearchTermsView(), SourcesTable(), toRow(), checkRange() (+21 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.25
Nodes (21): createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset(), deleteProduct() (+13 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.18
Nodes (18): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+10 more)

### Community 70 - "nav.tsx"
Cohesion: 0.16
Nodes (20): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+12 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.12
Nodes (30): PartnerGrid(), PartnersView(), PicNames(), pricesHref(), Row, withField(), cleanShortName(), createPartner() (+22 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.25
Nodes (10): deleteWorkflowFile(), getWorkflow(), requireEditor(), requireViewer(), Result, saveWorkflowContent(), SECTION, WorkflowContent (+2 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.13
Nodes (20): BlockedSendersDialog(), formatDay(), CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey() (+12 more)

### Community 75 - "session.ts"
Cohesion: 0.13
Nodes (34): accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, DefaultPageCard(), SettingsPage(), TeamPage(), changeOwnPassword() (+26 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.06
Nodes (60): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block, BlockMode, newBlock() (+52 more)

### Community 77 - "page.tsx"
Cohesion: 0.11
Nodes (36): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+28 more)

### Community 78 - "devDependencies"
Cohesion: 0.28
Nodes (14): AdsBulkGeneratorPage(), createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset(), deleteStoreUrl(), listBrandLogos(), listPdpPresets() (+6 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.15
Nodes (22): AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile, CAMPAIGN_MEDIA, createSbAdGroup() (+14 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.10
Nodes (35): fetchSkuPricing(), requireStaff(), marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS (+27 more)

### Community 82 - "package.json"
Cohesion: 0.08
Nodes (41): RFC-5322, blockTargetOf(), buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText() (+33 more)

### Community 83 - "nav.tsx"
Cohesion: 0.08
Nodes (33): AlertActions(), AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow() (+25 more)

### Community 84 - "devDependencies"
Cohesion: 0.25
Nodes (10): BaseCampaignInput, budgetFor(), buildSponsoredBrandsBulk(), CampaignInput, dedupeKeywords(), emptyRow(), HEADER, SHEET_NAME (+2 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.06
Nodes (86): DeleteEventTransfers(), LEVEL_CLASS, StaffAccessImportDialog(), EventLine(), RecentActivity(), TargetCard(), RestoreBody(), useLibraryPendingCount() (+78 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.07
Nodes (43): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+35 more)

### Community 89 - "session.ts"
Cohesion: 0.33
Nodes (6): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 91 - "listing-table.tsx"
Cohesion: 0.13
Nodes (28): FeedbackPage(), DATE_TIME, FeedbackList(), FeedbackRow(), StatusFilter, FIXED_PAGES, PAGES, usePageLabel() (+20 more)

### Community 92 - "shared.tsx"
Cohesion: 0.14
Nodes (13): ActivePlanRef, ExchangeRate, Flexibility, FLEXIBILITY_HELP, PriceChange, PriceHistoryPoint, PriceListData, VARIABLE_RATE (+5 more)

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.11
Nodes (28): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+20 more)

### Community 94 - "import-templates.ts"
Cohesion: 0.13
Nodes (23): bulkImportListingNotes(), BulkNotesResult, getListingScoreOverview(), ListingNotesInput, ListingScoreOverview, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+15 more)

### Community 95 - "price-list-import.tsx"
Cohesion: 0.27
Nodes (8): workflowAccess(), GET(), POST(), sourcingAccess(), GET(), isValidScope(), WorkflowFile, canEditItem()

### Community 96 - "marketplaces.ts"
Cohesion: 0.05
Nodes (100): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), LocalSlot(), localZoneAbbr(), ManualSlotPicker(), MarketplaceClock() (+92 more)

### Community 97 - "partners.ts"
Cohesion: 0.08
Nodes (45): Option, SearchableSelect(), AssetsSection(), BrandsSection(), KeywordGarageSection(), SyncNotice(), useCanEdit(), AddPriceDialog() (+37 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.60
Nodes (3): GET(), GET(), signedFileUrl()

### Community 99 - "permissions.ts"
Cohesion: 0.09
Nodes (20): BANDS, compareRows(), Filter, ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode, LaunchBulkDialog() (+12 more)

### Community 100 - "task-form-dialog.tsx"
Cohesion: 0.13
Nodes (21): inter, metadata, RootLayout(), CORE_VALUES, CoreValue, CoreValues(), I18nProvider(), LOCALE_TAGS (+13 more)

### Community 101 - "chart.tsx"
Cohesion: 0.22
Nodes (10): DashboardPage(), BroadcastButton(), BroadcastCandidate, UpcomingEvent, UpcomingTask, listTasks(), calendar, ppcTopUp (+2 more)

### Community 102 - "chart.tsx"
Cohesion: 0.18
Nodes (25): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+17 more)

### Community 103 - "use-persisted-state.ts"
Cohesion: 0.17
Nodes (18): ACTIVE_STAGES, planSourcingImport(), readImportSheet(), SourcingProductInput, SourcingRef, cellText(), ID_ALIASES, linkCells() (+10 more)

### Community 104 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.18
Nodes (10): Architecture, Default page (`staff.default_page`), graphify, Internationalization (English / 中文), Key Conventions, Key File Reference, LaLaGreen Automation Portal — Developer Guide, Page Header Component (+2 more)

### Community 105 - "ppc-marketplace-time.ts"
Cohesion: 0.50
Nodes (4): EXCLUDED, getHolidayTasks(), getInstances(), HOLIDAY_COUNTRIES

### Community 106 - "Auth System"
Cohesion: 0.22
Nodes (9): Adding a new staff member, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Auth System, Environment variables, How it works, Login flow, Page access levels (view-only vs edit), Public routes (no auth required) (+1 more)

### Community 107 - "ppc-top-up-chart.tsx"
Cohesion: 0.20
Nodes (17): MasterListSyncPreview, SyncInfo, FLEXIBILITY_OPTIONS, cellText(), ImportColumn, ImportField, normalize(), Parsed (+9 more)

### Community 108 - "sourcing-template.ts"
Cohesion: 0.25
Nodes (14): GET(), SOURCING_IMPORT_COLUMNS, addExampleSheet(), addInstructionsSheet(), buildSourcingTemplate(), EXAMPLE_ROWS, EXPORT_COLUMNS, EXPORT_RULES (+6 more)

### Community 109 - "ppc-daily-cap.ts"
Cohesion: 0.67
Nodes (3): AccessibleCalendar, CalendarSummary, CalendarRole

### Community 110 - "package.json"
Cohesion: 0.25
Nodes (19): compareProfileTasks(), NewTeamDialog(), PersonChip(), StaffProfileView(), TaskPriorityPill(), addFunctionalManager(), addTeamMember(), createTeam() (+11 more)

### Community 111 - "sku-grouping.ts"
Cohesion: 0.39
Nodes (7): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), PriceHistory

### Community 112 - "Navigation & Adding a Page"
Cohesion: 0.50
Nodes (4): Adding a Layer-1 group, Adding a page to an existing group, Adding an API route, Navigation & Adding a Page

### Community 114 - "page.tsx"
Cohesion: 0.23
Nodes (12): POST(), POST(), toLocale(), setLocaleCookie(), landingPathFor(), clearSessionCookie(), getSecretKey(), setSessionCookie() (+4 more)

### Community 115 - "page.tsx"
Cohesion: 0.13
Nodes (23): GET(), SkillsOverviewPage(), PageGuideButton(), StaffDrilldown(), Tab, sendBroadcast(), countUnread(), getUnreadNotificationCount() (+15 more)

### Community 117 - "xlsx"
Cohesion: 0.40
Nodes (5): SpreadsheetView(), pasteToFile(), ReadSheet, readWorkbook(), xlsx

### Community 118 - "signedFileUrl"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 128 - "format.ts"
Cohesion: 0.09
Nodes (27): AccessRow(), PortalLayout(), LanguageCard(), PasswordField(), JobRoleEditor(), DashboardLink(), CategoryPill(), FeedbackWidget() (+19 more)

## Knowledge Gaps
- **520 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+515 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `partners.ts` to `format.ts`, `PPC Top-Up Automation`, `Sponsored Brands Upload - Campaign Data`, `product-block.tsx`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Redirect Page`, `sp-api.ts`, `page.tsx`, `client.ts`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `fba-fee-calculator.ts`, `page-header.tsx`, `nav.ts`, `dashboard-access-grid.tsx`, `alert-change.tsx`, `layout.tsx`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `page.tsx`, `fba-fee-calculator.ts`, `nav.tsx`, `CalendarSummary`, `package.json`, `listing-table.tsx`, `staff-drilldown.tsx`, `permissions.ts`, `chart.tsx`, `package.json`, `sku-grouping.ts`, `page.tsx`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Why does `getSession()` connect `page.tsx` to `calendar.ts`, `format.ts`, `Auth & Staff Management`, `PPC Top-Up Automation`, `PPC Schedule AI Import`, `Root Layout`, `projects.ts`, `page.tsx`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `server.ts`, `permissions.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `page-header.tsx`, `marketplaces.ts`, `page.tsx`, `build.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `devDependencies`, `restoreMailImpl`, `package.json`, `CalendarSummary`, `session.ts`, `listing-table.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `price-list-import.tsx`, `marketplaces.ts`, `trends-view.tsx`, `chart.tsx`, `chart.tsx`, `sourcing-template.ts`, `package.json`, `page.tsx`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `projects.ts`, `page.tsx`, `client.ts`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `getStaffDirectory`, `page.tsx`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `layout.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `session.ts`, `devDependencies`, `CalendarSummary`, `listing-table.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `price-list-import.tsx`, `marketplaces.ts`, `trends-view.tsx`, `chart.tsx`, `chart.tsx`, `use-persisted-state.ts`, `package.json`, `page.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _523 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08985200845665962 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.11397849462365592 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.13417190775681342 - nodes in this community are weakly interconnected._