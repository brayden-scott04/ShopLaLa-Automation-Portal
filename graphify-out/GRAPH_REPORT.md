# Graph Report - LaLaGreen-Automation-Portal  (2026-12-03)

## Corpus Check
- 288 files · ~239,194 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2309 nodes · 7905 edges · 91 communities (69 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.52)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1f62de7a`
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
- canManageProfiles
- listing-table.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 258 edges
2. `createServiceClient()` - 203 edges
3. `getSession()` - 151 edges
4. `useT()` - 107 edges
5. `createClient()` - 99 edges
6. `requireItemEdit()` - 66 edges
7. `Button()` - 53 edges
8. `assertItemAccess()` - 52 edges
9. `useCanEdit()` - 51 edges
10. `getT()` - 39 edges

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

## Communities (91 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.06
Nodes (60): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+52 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.06
Nodes (89): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+81 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.14
Nodes (56): AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createCalendar(), createTask(), deleteCalendar() (+48 more)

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
Cohesion: 0.09
Nodes (30): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), newBlock(), PartnerGrid(), PartnersView() (+22 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (28): ViewOnlyBadge(), PageHeader(), PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, companyInbox (+20 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.14
Nodes (31): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku() (+23 more)

### Community 10 - "utils.ts"
Cohesion: 0.07
Nodes (56): WorkflowDiagram(), DeleteFileDialog(), fromForm(), LANG_KEYS, Save, SaveFooter(), Section, STEP_FIELDS (+48 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.18
Nodes (35): addQuote(), addSupplier(), archiveSourcing(), clip(), completeSourcing(), deleteQuotes(), deleteSourcingProduct(), deleteSupplier() (+27 more)

### Community 13 - "Root Layout"
Cohesion: 0.09
Nodes (28): ActionResult, BrandLibraryItem, BrandLibrarySection(), MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet() (+20 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.04
Nodes (44): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+36 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (53): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), PersonRow() (+45 more)

### Community 25 - "projects.ts"
Cohesion: 0.06
Nodes (53): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+45 more)

### Community 26 - "page.tsx"
Cohesion: 0.13
Nodes (30): fetchSkuPricing(), requireStaff(), marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk(), credentialsFor() (+22 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.06
Nodes (52): GET(), ICONS, NotificationsPanel(), announceNotificationsChanged(), parseCount(), parseList(), useNotifications(), usePoll() (+44 more)

### Community 42 - "projects.ts"
Cohesion: 0.15
Nodes (17): workflowAccess(), GET(), POST(), sourcingAccess(), GET(), IMAGE_KINDS, POST(), PortalLayout() (+9 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.21
Nodes (20): StaffDrilldown(), Tab, compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError() (+12 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (58): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+50 more)

### Community 45 - "mail.ts"
Cohesion: 0.10
Nodes (30): RFC-5322, buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages() (+22 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.10
Nodes (21): SizeProps, completionIssues(), PACK_STRUCTURE_LABELS, PACK_STRUCTURES, PackStructure, parseRefs(), present(), QUOTE_FIELD_COLUMNS (+13 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.11
Nodes (39): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), ACCOUNT_NAMES, BulkNotesDialog(), PingCandidate, PingResult, markdownComponents (+31 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.18
Nodes (19): TaskFormDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, PingButton(), TaskInput, TaskUpdate, MONTH_WEEK_OPTIONS, RepeatFreq (+11 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.18
Nodes (30): formatDate(), SearchResults(), toResult(), UpcomingPanel(), WeekView(), WEEKDAY_INITIALS, YearView(), CalendarPage() (+22 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.10
Nodes (56): EventLine(), useRelativeTime(), PageGuideDialog(), HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText() (+48 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (34): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+26 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.09
Nodes (29): EMPTY_SIZES, LinkField(), ProductDetail(), quoteLabel(), QuoteRow(), ProductDialog(), ConfirmDialog(), Field() (+21 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.10
Nodes (37): blockTargetOf(), cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findSentMailbox(), findTrashMailbox(), folderPath() (+29 more)

### Community 56 - "session.ts"
Cohesion: 0.18
Nodes (10): DashboardPage(), ManageAccessDialog(), BroadcastButton(), BroadcastCandidate, PriorityChip(), UpcomingEvent, UpcomingTask, getStaffDirectory() (+2 more)

### Community 57 - "page.tsx"
Cohesion: 0.20
Nodes (19): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), requireView() (+11 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.07
Nodes (59): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+51 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.10
Nodes (34): Option, SearchableSelect(), CalendarSidebar(), useCanEdit(), AddPriceDialog(), DetailSelect(), formatPercent(), ImportPricesSheet() (+26 more)

### Community 60 - "nav.ts"
Cohesion: 0.15
Nodes (16): AlertChange(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow(), norm(), SEVERITY_STYLES (+8 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.08
Nodes (55): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+47 more)

### Community 62 - "page.tsx"
Cohesion: 0.12
Nodes (32): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), importProductPrices(), listFactories(), listProductPrices(), NUMERIC_DETAILS (+24 more)

### Community 63 - "build.ts"
Cohesion: 0.20
Nodes (16): bulkImportListingNotes(), getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor(), requireEditor() (+8 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.14
Nodes (22): accessSummary(), ManageUsersPage(), AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts (+14 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.22
Nodes (11): Block, BlockMode, ProductBlock(), todayIso(), toLines(), Card(), CardAction(), CardContent() (+3 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.16
Nodes (23): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, Result, Section() (+15 more)

### Community 67 - "layout.tsx"
Cohesion: 0.15
Nodes (25): AdsBulkGeneratorPage(), Step, SegmentOption, Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger() (+17 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.12
Nodes (36): STEPS, WizardStep, AssetsSection(), BrandsSection(), COUNTRIES, KeywordGarageSection(), Brand, CampaignProduct (+28 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.16
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 70 - "nav.tsx"
Cohesion: 0.10
Nodes (36): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+28 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.23
Nodes (11): ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION, THEMES (+3 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.31
Nodes (12): cleanShortName(), createPartner(), deletePartner(), friendlyError(), listPartners(), movePartner(), renamePartner(), requirePageEdit() (+4 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.18
Nodes (9): PricePlan, MARKETPLACE_CODES, MARKETPLACE_IDS, MarketplaceCode, Region, REGION_HOSTS, REGION_LABELS, SKU_REGION_LABELS (+1 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.14
Nodes (19): BlockedSendersDialog(), formatDay(), CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey() (+11 more)

### Community 75 - "session.ts"
Cohesion: 0.09
Nodes (34): inter, metadata, RootLayout(), AccessRow(), LanguageCard(), PasswordField(), SettingsPage(), DirectoryEntry (+26 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.12
Nodes (27): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+19 more)

### Community 77 - "page.tsx"
Cohesion: 0.10
Nodes (47): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+39 more)

### Community 78 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.33
Nodes (10): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PriceType, requirePageEdit(), requirePlanAccess() (+2 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 82 - "package.json"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 83 - "nav.tsx"
Cohesion: 0.50
Nodes (4): EXCLUDED, getHolidayTasks(), getInstances(), HOLIDAY_COUNTRIES

### Community 84 - "devDependencies"
Cohesion: 0.07
Nodes (53): POST(), POST(), LoginPage(), OrgChartPage(), SkillsOverviewPage(), CORE_VALUES, CoreValue, CoreValues() (+45 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.67
Nodes (3): AccessibleCalendar, CalendarSummary, CalendarRole

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.17
Nodes (18): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+10 more)

### Community 90 - "canManageProfiles"
Cohesion: 0.12
Nodes (31): EMPTY_ACCESS, StaffMember, changeOwnPassword(), createStaffMember(), deleteStaffMember(), listStaff(), renameStaffMember(), requireAdmin() (+23 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.10
Nodes (35): FeedbackPage(), CategoryPill(), DATE_TIME, FeedbackList(), FeedbackRow(), StatusFilter, FeedbackWidget(), listeners (+27 more)

## Knowledge Gaps
- **407 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+402 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `Root Layout`, `sp-api.ts`, `projects.ts`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `fba-fee-calculator.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `listing-score.ts`, `nav.tsx`, `pricing-update.ts`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `page.tsx`, `fba-fee-calculator.ts`, `devDependencies`, `canManageProfiles`, `listing-table.tsx`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Why does `getSession()` connect `Auth & Staff Management` to `calendar.ts`, `PPC Top-Up Automation`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `projects.ts`, `page.tsx`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `server.ts`, `permissions.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `page.tsx`, `build.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `price-change-plans.ts`, `devDependencies`, `canManageProfiles`, `listing-table.tsx`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `Sponsored Brands Bulk XLSX Builder` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `sp-api.ts`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `getStaffDirectory`, `page.tsx`, `fba-fee-tracker-constants.ts`, `page.tsx`, `build.ts`, `layout.tsx`, `listing-score.ts`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `page.tsx`, `price-change-plans.ts`, `devDependencies`, `listing-table.tsx`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _410 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06298076923076923 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05974607916355489 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.13847117794486216 - nodes in this community are weakly interconnected._