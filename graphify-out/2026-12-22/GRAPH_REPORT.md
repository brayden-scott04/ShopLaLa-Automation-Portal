# Graph Report - LaLaGreen-Automation-Portal  (2026-12-22)

## Corpus Check
- 341 files · ~306,233 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2813 nodes · 9892 edges · 111 communities (88 shown, 23 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.54)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `72f7c90c`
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
- use-persisted-state.ts
- LaLaGreen Automation Portal — Developer Guide
- Auth System
- sourcing-template.ts
- sku-grouping.ts
- Navigation & Adding a Page
- import-templates.ts
- session.ts
- format.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 308 edges
2. `createServiceClient()` - 240 edges
3. `getSession()` - 178 edges
4. `useT()` - 161 edges
5. `createClient()` - 104 edges
6. `requireItemEdit()` - 73 edges
7. `Button()` - 63 edges
8. `getT()` - 59 edges
9. `useCanEdit()` - 58 edges
10. `assertItemAccess()` - 56 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/search-terms/search-terms-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/search-terms/search-terms-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (111 total, 23 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.08
Nodes (46): GET(), Home(), LEVEL_CLASS, AccessChange, AccessImportDeletion, AccessImportPreview, AccessImportUser, effective() (+38 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (101): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), LocalSlot(), localZoneAbbr(), ManualSlotPicker(), MarketplaceClock() (+93 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.11
Nodes (56): ManageAccessDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, AccessibleCalendar, AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed() (+48 more)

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
Cohesion: 0.15
Nodes (10): MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS, REGION_CELL_OPTIONS, REGION_WORDS, regionsCell() (+2 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.08
Nodes (21): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, calendar, defineNavItem(), finance (+13 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.14
Nodes (29): asinsFor(), bulkSaveLaunchSteps(), clip(), createLaunchProduct(), deleteLaunchProduct(), duplicateSku(), factoryPics(), LaunchBulkInput (+21 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (50): WorkflowDiagram(), DeleteFileDialog(), fromForm(), LANG_KEYS, Save, SaveFooter(), Section, STEP_FIELDS (+42 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.14
Nodes (20): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), withBoldTitle() (+12 more)

### Community 13 - "Root Layout"
Cohesion: 0.11
Nodes (30): Row, BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, FeeAlert (+22 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.12
Nodes (30): buildRows(), FbaFeeTrackerView(), pct(), relativeTime(), TierBadge(), tierLabel(), Banded, dimensionalWeightOf() (+22 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.07
Nodes (27): Ads Bulk Generator tables, Calendar recurrence (`/others/calendar`), Company Inbox blocklist (`mail_blocked_senders`), Database (Supabase), Excel upload templates ("Download template"), Export → edit → import ("Export" buttons), FBA Fee Tracker tables, Feedback (`feedback`, `feedback_events`) (+19 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (51): DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), TopDialog(), useAccountForName() (+43 more)

### Community 25 - "projects.ts"
Cohesion: 0.14
Nodes (39): DeleteScopeDialog(), NameCalendarDialog(), formatDate(), Result, SearchResults(), toResult(), TaskFormDialog(), CalendarPage() (+31 more)

### Community 26 - "page.tsx"
Cohesion: 0.07
Nodes (82): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, UntimedBar(), wrapToDay(), ZoneSelect() (+74 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.09
Nodes (33): IMAGE_KINDS, POST(), inter, metadata, RootLayout(), LoginPage(), DashboardPage(), CORE_VALUES (+25 more)

### Community 42 - "projects.ts"
Cohesion: 0.13
Nodes (27): GET(), GET(), workflowAccess(), GET(), POST(), GET(), sourcingAccess(), GET() (+19 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.12
Nodes (38): MasterListPage(), matchesRegion(), useCanEdit(), BulkForm(), LaunchBulkDialog(), LaunchChecklist(), PhaseCard(), Props (+30 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.06
Nodes (55): money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPES, sgtDate(), addInto() (+47 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (40): GET(), STATUS, blockTargetOf(), cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findSentMailbox() (+32 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.10
Nodes (48): ReadSheet, ACTIVE_STAGES, archiveSourcing(), clip(), deleteQuote(), deleteSupplier(), deleteUnusedPhotos(), fileNames() (+40 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.13
Nodes (26): WorkbookImportSupplier, compareKey(), comparisonGroups(), isMissing(), MergeKey, SupplierFields, blankQuote(), blankSupplier() (+18 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.12
Nodes (27): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+19 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.13
Nodes (36): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), applyMasterListSync(), ColumnDetectSchema, ColumnMapping (+28 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.17
Nodes (22): compareRows(), imagesMissing(), ListingScoreView(), OPPORTUNITIES, ListingCard(), LengthBar(), ListingSheet(), ListingTable() (+14 more)

### Community 51 - "server.ts"
Cohesion: 0.12
Nodes (22): BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL, SB_MAG_HEADER (+14 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (31): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SearchTermsLayout() (+23 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.10
Nodes (9): OrgChartPage(), PageHeader(), fbaFeeTracker, launchChecklist, listingScore, newProductLaunchWorkflow, partners, products (+1 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.15
Nodes (27): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, Section(), TaskCard() (+19 more)

### Community 56 - "session.ts"
Cohesion: 0.39
Nodes (8): localizeNavGroup(), localizeNavItem(), NAV_TEXT_KEYS, NavText(), useSubgroupLabel(), Translator, NavGroup, NavSubgroup

### Community 57 - "page.tsx"
Cohesion: 0.25
Nodes (16): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), Result (+8 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.15
Nodes (17): Row, Align, BulletRatio(), Count(), ListingTableRow, Ratio(), SortState, Th() (+9 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.08
Nodes (32): FeeBreakdownBody(), StatTile(), SearchableSelect(), CalendarSidebar(), PriorityPill(), ChatPanel(), BroadcastButton(), TaskPriorityPill() (+24 more)

### Community 60 - "nav.ts"
Cohesion: 0.19
Nodes (24): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+16 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.10
Nodes (42): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), ActivePlan(), formatWhen() (+34 more)

### Community 62 - "page.tsx"
Cohesion: 0.10
Nodes (37): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), importProductPrices(), listFactories(), listProductPrices(), NUMERIC_DETAILS (+29 more)

### Community 63 - "build.ts"
Cohesion: 0.17
Nodes (22): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PriceType, requirePageEdit(), requirePlanAccess() (+14 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.29
Nodes (16): compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError(), removeFunctionalManager(), removeTeamMember() (+8 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.08
Nodes (49): Option, SCOPE_OPTIONS, ACCOUNT_NAMES, BlockedSendersDialog(), formatDay(), BANDS, Filter, SORT_VALUE (+41 more)

### Community 67 - "layout.tsx"
Cohesion: 0.11
Nodes (29): isoDaysAgo(), pct(), relativeTime(), Row, SearchTermsView(), SourcesTable(), toRow(), checkRange() (+21 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.20
Nodes (25): CampaignProduct, createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset() (+17 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.17
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 70 - "nav.tsx"
Cohesion: 0.09
Nodes (41): Row, SkillsOverviewPage(), PageGuideButton(), getOrgChart(), getPageGuide(), normalizePath(), PageGuide, Result (+33 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.13
Nodes (18): ProductDialog(), ProductForm(), Field(), formatRefs(), isQuoteStatus(), parseRefs(), QUOTE_FIELD_COLUMNS, QUOTE_STATUS_ZH (+10 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.12
Nodes (30): PartnerGrid(), PartnersView(), PicNames(), pricesHref(), Row, withField(), cleanShortName(), createPartner() (+22 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.32
Nodes (6): PriceListPage(), FeedbackPage(), listFeedback(), feedback, priceList, getItemAccess()

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.10
Nodes (42): accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, DefaultPageCard(), SettingsPage(), DirectoryEntry, TeamPage() (+34 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.08
Nodes (43): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+35 more)

### Community 77 - "page.tsx"
Cohesion: 0.11
Nodes (31): addPriceListSku(), allRangeSkus(), CostRow, getPriceList(), importPriceList(), listSkuPricePlans(), loadStoredRanges(), MergedRange (+23 more)

### Community 78 - "devDependencies"
Cohesion: 0.28
Nodes (14): AdsBulkGeneratorPage(), createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset(), deleteStoreUrl(), listBrandLogos(), listPdpPresets() (+6 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.08
Nodes (44): BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST(), AD_GROUP_MEDIA (+36 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.14
Nodes (28): marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk(), credentialsFor(), extractFeaturedPricing(), extractOfferPrice() (+20 more)

### Community 82 - "package.json"
Cohesion: 0.09
Nodes (33): RFC-5322, buildRawMessage(), cachedFetchMessages(), CRLF, encodeHeaderText(), extractText(), fetchMessages(), findImageParts() (+25 more)

### Community 83 - "nav.tsx"
Cohesion: 0.09
Nodes (28): AlertActions(), AlertChange(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow(), norm() (+20 more)

### Community 84 - "devDependencies"
Cohesion: 0.26
Nodes (12): getAccessibleCalendarMap(), getMyCalendars(), getTasksForRange(), getUpcomingTasks(), hydrateTasks(), loadSharedInTaskRows(), rowTouchesRange(), searchCalendarTasks() (+4 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.08
Nodes (62): HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText(), CoverageBar(), PersonChip(), SkillDetailView() (+54 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.22
Nodes (15): dedupeAddresses(), parseAddressList(), sendMailReplyImpl(), sendTitanEmail(), sendYahooEmail(), ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities() (+7 more)

### Community 88 - "package.json"
Cohesion: 0.05
Nodes (71): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+63 more)

### Community 89 - "session.ts"
Cohesion: 0.39
Nodes (6): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 91 - "listing-table.tsx"
Cohesion: 0.15
Nodes (22): FeedbackWidget(), listeners, readHidden(), subscribe(), writeHidden(), addFeedbackNote(), cleanNote(), deleteFeedback() (+14 more)

### Community 92 - "shared.tsx"
Cohesion: 0.39
Nodes (5): ProductDetail(), fileUrl(), SourcingView(), deleteSourcingProduct(), SourcingView

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.20
Nodes (11): AcknowledgedCell(), formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip(), TasksPage() (+3 more)

### Community 94 - "import-templates.ts"
Cohesion: 0.20
Nodes (16): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+8 more)

### Community 95 - "price-list-import.tsx"
Cohesion: 0.36
Nodes (8): GET(), countUnread(), getUnreadNotificationCount(), listNotifications(), markAllNotificationsRead(), markNotificationRead(), Row, toNotification()

### Community 96 - "marketplaces.ts"
Cohesion: 0.21
Nodes (16): MasterListSyncPreview, SyncInfo, cellText(), ImportColumn, normalize(), Parsed, parseFlexibility(), parseMoney() (+8 more)

### Community 97 - "partners.ts"
Cohesion: 0.08
Nodes (55): SCOPE_CURRENCY, ActionResult, BrandLibraryItem, BrandLibrarySection(), distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft() (+47 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.14
Nodes (25): FactoryDialog(), FactoryForm(), QuoteDialog(), QuoteForm(), WIDE_FIELDS, Column, FactoryCard(), importedSpan() (+17 more)

### Community 99 - "permissions.ts"
Cohesion: 0.08
Nodes (25): DimsDiff(), dimsText(), Filter, money(), num(), SkuDetail(), SortKey, SortTh() (+17 more)

### Community 100 - "task-form-dialog.tsx"
Cohesion: 0.48
Nodes (6): parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount(), PortalNotification

### Community 101 - "chart.tsx"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 103 - "use-persisted-state.ts"
Cohesion: 0.22
Nodes (14): SourcingProductInput, SourcingRef, cellText(), ID_ALIASES, linkCells(), normalizeHeader(), parseLinkCell(), parsePriority() (+6 more)

### Community 104 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.18
Nodes (10): Architecture, Default page (`staff.default_page`), graphify, Internationalization (English / 中文), Key Conventions, Key File Reference, LaLaGreen Automation Portal — Developer Guide, Page Header Component (+2 more)

### Community 106 - "Auth System"
Cohesion: 0.22
Nodes (9): Adding a new staff member, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Auth System, Environment variables, How it works, Login flow, Page access levels (view-only vs edit), Public routes (no auth required) (+1 more)

### Community 108 - "sourcing-template.ts"
Cohesion: 0.29
Nodes (13): SOURCING_IMPORT_COLUMNS, addExampleSheet(), addInstructionsSheet(), buildSourcingTemplate(), EXAMPLE_ROWS, EXPORT_COLUMNS, EXPORT_RULES, fill() (+5 more)

### Community 111 - "sku-grouping.ts"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 112 - "Navigation & Adding a Page"
Cohesion: 0.50
Nodes (4): Adding a Layer-1 group, Adding a page to an existing group, Adding an API route, Navigation & Adding a Page

### Community 120 - "import-templates.ts"
Cohesion: 0.13
Nodes (24): FLEXIBILITY_OPTIONS, IMPORT_COLUMNS, Section, addExportMarker(), ExportMarker, Cell, ENTRIES, exportEntry (+16 more)

### Community 124 - "session.ts"
Cohesion: 0.25
Nodes (12): POST(), POST(), toLocale(), setLocaleCookie(), toRole(), clearSessionCookie(), getSecretKey(), setSessionCookie() (+4 more)

### Community 128 - "format.ts"
Cohesion: 0.08
Nodes (32): AccessRow(), DeleteEventTransfers(), LanguageCard(), PasswordField(), JobRoleEditor(), StaffAccessImportDialog(), DashboardLink(), CategoryPill() (+24 more)

## Knowledge Gaps
- **490 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+485 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `format.ts`, `calendar.ts`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Redirect Page`, `sp-api.ts`, `projects.ts`, `page.tsx`, `tabs.tsx`, `page-header.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `fba-fee-calculator.ts`, `nav.tsx`, `CalendarSummary`, `package.json`, `listing-table.tsx`, `shared.tsx`, `staff-drilldown.tsx`, `partners.ts`, `trends-view.tsx`, `permissions.ts`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Why does `getSession()` connect `projects.ts` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `monday.com Dashboards — Comprehensive Reference`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `build.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `page.tsx`, `nav.ts`, `page.tsx`, `build.ts`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `devDependencies`, `price-change-plans.ts`, `package.json`, `devDependencies`, `canManageProfiles`, `package.json`, `session.ts`, `listing-table.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `price-list-import.tsx`, `session.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `build.ts`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `page.tsx`, `nav.ts`, `page.tsx`, `build.ts`, `marketplaces.ts`, `layout.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `session.ts`, `page.tsx`, `devDependencies`, `listing-table.tsx`, `shared.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `price-list-import.tsx`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _493 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07878787878787878 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05069260241674035 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.10987726475745178 - nodes in this community are weakly interconnected._