# Graph Report - LaLaGreen-Automation-Portal  (2026-12-02)

## Corpus Check
- 259 files · ~214,221 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2070 nodes · 6892 edges · 92 communities (70 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `47d4e7a3`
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
- listing-sheet.tsx
- price-change-plans.ts
- fba-fee-calculator.ts
- page.tsx
- staff-profile.ts
- nav.tsx
- devDependencies
- vercel.json
- package.json
- canManageProfiles
- package.json
- fba-fee-tracker-constants.ts
- canManageProfiles
- listing-table.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 227 edges
2. `createServiceClient()` - 160 edges
3. `getSession()` - 133 edges
4. `createClient()` - 97 edges
5. `useT()` - 88 edges
6. `requireItemEdit()` - 58 edges
7. `assertItemAccess()` - 50 edges
8. `useCanEdit()` - 47 edges
9. `Button()` - 45 edges
10. `getT()` - 34 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (92 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.16
Nodes (21): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+13 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.20
Nodes (19): GET(), isManualTopUpFuture(), LiveProjectionCard(), cancelManualTopUp(), createManualTopUp(), requirePageEdit(), computeProjectedRows(), computeRunningTotals() (+11 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.18
Nodes (18): AcosScheduleCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass(), toNumericAmount(), DetectedSheet, CountryConfig (+10 more)

### Community 3 - "Package Dependencies (package.json)"
Cohesion: 0.08
Nodes (26): dependencies, @anthropic-ai/sdk, @base-ui/react, bcryptjs, class-variance-authority, clsx, date-holidays, @dnd-kit/core (+18 more)

### Community 4 - "Sponsored Brands Upload - Campaign Data"
Cohesion: 0.12
Nodes (20): InlineReply(), InlineReplyHandle, InlineReplyProps, MODES, ReplyDraft, SendResult, splitAddresses(), COLORS (+12 more)

### Community 5 - "shadcn/ui Component Registry Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 6 - "PPC Schedule AI Import"
Cohesion: 0.07
Nodes (74): AdsBulkGeneratorPage(), Step, compareProfileTasks(), StaffProfileView(), CampaignProduct, createBrand(), createKeywordTheme(), createVideoAsset() (+66 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.07
Nodes (23): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, defineNavItem(), fbaFeeTracker, finance (+15 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.11
Nodes (32): marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS, asNumber(), callSpApi() (+24 more)

### Community 10 - "utils.ts"
Cohesion: 0.11
Nodes (35): WorkflowDiagram(), StepEditDialog(), toForm(), FileList(), fill(), Segmented(), SopDialog(), StepPanel() (+27 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.18
Nodes (19): BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, getFbaFeeOverview(), getSkuFeeHistory() (+11 more)

### Community 13 - "Root Layout"
Cohesion: 0.11
Nodes (28): ActionResult, BrandLibraryItem, BrandLibrarySection(), ProductBlock(), todayIso(), toLines(), Option, CalendarSidebar() (+20 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (41): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+33 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.10
Nodes (33): DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), TopDialog(), useAccountForName() (+25 more)

### Community 25 - "projects.ts"
Cohesion: 0.13
Nodes (28): budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile (+20 more)

### Community 26 - "page.tsx"
Cohesion: 0.10
Nodes (33): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+25 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.33
Nodes (12): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), useRelativeTime() (+4 more)

### Community 42 - "projects.ts"
Cohesion: 0.24
Nodes (18): AcosManualTopUp, cancelAcosManualTopUp(), createAcosManualTopUp(), listAcosManualTopUps(), requirePageEdit(), requireStaff(), AcosBandSettings, AcosScheduleRow (+10 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.13
Nodes (26): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+18 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.10
Nodes (33): FeeBreakdownBody(), addInto(), emptyTotals(), FeeBreakdown, FeeBreakdownFamily, FeeBreakdownType, FeeRow, getFeeBreakdown() (+25 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (31): RFC-5322, buildRawMessage(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages(), findTextPart() (+23 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.16
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.13
Nodes (31): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), BulkNotesDialog(), PingCandidate, PingResult, announceNotificationsChanged(), markdownComponents (+23 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.18
Nodes (13): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), FACTORY_FIELDS, FORWARDER_FIELDS, FORWARDER_LANES (+5 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.08
Nodes (34): money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES, sgtDate() (+26 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.08
Nodes (31): STEPS, WizardStep, MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, ChatPanel() (+23 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (28): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+20 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.05
Nodes (134): DayTasksDialog(), DayView(), ManageAccessDialog(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate() (+126 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.11
Nodes (32): cachedFetchMessages(), cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), findSentMailbox(), findTrashMailbox(), folderPath(), getMailMessageImpl() (+24 more)

### Community 56 - "session.ts"
Cohesion: 0.20
Nodes (14): POST(), POST(), sendBroadcast(), toLocale(), setLocaleCookie(), toRole(), clearSessionCookie(), getSecretKey() (+6 more)

### Community 57 - "page.tsx"
Cohesion: 0.33
Nodes (7): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), NAV_GROUPS, SUBGROUP_LABELS

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.20
Nodes (17): getStaffId(), createGoal(), deleteGoal(), getGoalProgress(), GOAL_SCOPES, GoalProgress, isValidDate(), listGoals() (+9 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.08
Nodes (34): SearchableSelect(), TextPair(), LengthBar(), BulletRatio(), Count(), Ratio(), Th(), PageGuideButton() (+26 more)

### Community 60 - "nav.ts"
Cohesion: 0.07
Nodes (48): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block, BlockMode, newBlock() (+40 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.06
Nodes (82): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+74 more)

### Community 62 - "page.tsx"
Cohesion: 0.10
Nodes (44): AddPriceDialog(), DetailSelect(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView(), addProductPrice() (+36 more)

### Community 63 - "build.ts"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.19
Nodes (20): AMOUNT_HINTS, analyzeScheduleImport(), ColumnDetectSchema, ColumnMapping, COUNTRY_ALIASES, COUNTRY_HINTS, detectColumnBlocks(), detectColumnsWithAi() (+12 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.22
Nodes (12): PpcTopUpCharts(), fetchAllScheduleRows(), findIncompleteCountries(), getDailyCapConfig(), requirePageEdit(), requireStaff(), updateCountrySettings(), updateScheduleSlots() (+4 more)

### Community 67 - "layout.tsx"
Cohesion: 0.06
Nodes (74): DashboardPage(), AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey() (+66 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.32
Nodes (18): cleanText(), deleteOrgDepartment(), deleteOrgNode(), deleteOrgPerson(), moveOrgDepartment(), moveOrgNode(), personError(), requireEditor() (+10 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.12
Nodes (26): accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, updatePermissions(), ALL_ITEM_IDS, NO_VIEW_ONLY, resolveAll() (+18 more)

### Community 70 - "nav.tsx"
Cohesion: 0.17
Nodes (19): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+11 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.16
Nodes (18): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, isAllowed(), BaseCampaignInput (+10 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.21
Nodes (15): createSkill(), requireSkillsEditor(), Result, setStaffSkillLevel(), StaffSkillsView, tr(), Vars, Skill (+7 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.39
Nodes (6): workflowAccess(), GET(), POST(), isValidScope(), WorkflowFile, canEditItem()

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.18
Nodes (13): PortalLayout(), DashboardLink(), Sidebar(), Topbar(), deleteWorkflowFile(), getWorkflow(), requireEditor(), requireViewer() (+5 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.25
Nodes (16): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), deleteSku(), fetchAmazonMissingSkus(), readAllSkusOrdered() (+8 more)

### Community 77 - "page.tsx"
Cohesion: 0.10
Nodes (47): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+39 more)

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.33
Nodes (10): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PriceType, requirePageEdit(), requirePlanAccess() (+2 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "page.tsx"
Cohesion: 0.15
Nodes (23): GET(), ICONS, NotificationsPanel(), parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount() (+15 more)

### Community 82 - "staff-profile.ts"
Cohesion: 0.09
Nodes (20): AccessRow(), LanguageCard(), PasswordField(), LoginForm(), PriorityChip(), DeleteFileDialog(), SaveFooter(), TeamEditDialog() (+12 more)

### Community 83 - "nav.tsx"
Cohesion: 0.39
Nodes (8): localizeNavGroup(), localizeNavItem(), NAV_TEXT_KEYS, NavText(), useSubgroupLabel(), Translator, NavGroup, NavSubgroup

### Community 84 - "devDependencies"
Cohesion: 0.10
Nodes (27): inter, metadata, RootLayout(), LoginPage(), OrgChartPage(), CORE_VALUES, CoreValue, CoreValues() (+19 more)

### Community 86 - "package.json"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.15
Nodes (19): ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedSkuSheet, detectStatusColumnHeuristically(), extractSkusFromSheet(), findColumn() (+11 more)

### Community 89 - "fba-fee-tracker-constants.ts"
Cohesion: 0.29
Nodes (7): FeeAlert, ALERT_CAUSES, ALERT_KIND_LABELS, ALERT_KINDS, ALERT_STATUS_LABELS, AlertCause, AlertKind

### Community 90 - "canManageProfiles"
Cohesion: 0.19
Nodes (19): SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage(), changeOwnPassword(), createStaffMember(), deleteStaffMember(), getCurrentUser() (+11 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.67
Nodes (3): PriceListPage(), priceList, getItemAccess()

## Knowledge Gaps
- **384 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+379 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `Root Layout`, `sp-api.ts`, `page.tsx`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `fba-fee-calculator.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `layout.tsx`, `staff-drilldown.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `fba-fee-calculator.ts`, `page.tsx`, `staff-profile.ts`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Why does `getSession()` connect `layout.tsx` to `PPC Top-Up Automation`, `PPC Schedule AI Import`, `Sponsored Brands Bulk XLSX Builder`, `projects.ts`, `page.tsx`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-calculator.ts`, `server.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `marketplaces.ts`, `alert-change.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `page.tsx`, `price-change-plans.ts`, `page.tsx`, `package.json`, `canManageProfiles`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `PPC Schedule AI Import` to `PPC Top-Up Automation`, `Sponsored Brands Bulk XLSX Builder`, `projects.ts`, `fba-fee-calculator.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `alert-change.tsx`, `layout.tsx`, `listing-score.ts`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `session.ts`, `task-form-dialog.tsx`, `page.tsx`, `price-change-plans.ts`, `page.tsx`, `package.json`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _387 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `Sponsored Brands Upload - Campaign Data` be split into smaller, more focused modules?**
  _Cohesion score 0.1225296442687747 - nodes in this community are weakly interconnected._
- **Should `shadcn/ui Component Registry Config` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._