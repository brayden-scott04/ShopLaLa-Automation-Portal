# Graph Report - LaLaGreen-Automation-Portal  (2026-11-27)

## Corpus Check
- 249 files · ~200,431 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1950 nodes · 6413 edges · 76 communities (54 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.54)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1754c0a3`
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
- useT
- fba-fee-tracker-view.tsx
- task-form-dialog.tsx
- listing-sheet.tsx
- vercel.json

## God Nodes (most connected - your core abstractions)
1. `cn()` - 204 edges
2. `createServiceClient()` - 162 edges
3. `getSession()` - 131 edges
4. `createClient()` - 95 edges
5. `useT()` - 87 edges
6. `assertItemAccess()` - 49 edges
7. `Button()` - 44 edges
8. `getT()` - 32 edges
9. `getMyPermissions()` - 29 edges
10. `Skeleton()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SponsoredBrandsUploadLayout()` --calls--> `assertItemAccess()`  [EXTRACTED]
  app/(portal)/market-ops/automations/sponsored-brands-upload/layout.tsx → lib/permissions.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (76 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.13
Nodes (57): POST(), AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createTask(), deleteCalendar() (+49 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (97): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+89 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.23
Nodes (19): accessSummary(), ManageUsersPage(), StaffMember, changeOwnPassword(), createStaffMember(), deleteStaffMember(), getCurrentUser(), listStaff() (+11 more)

### Community 3 - "Package Dependencies (package.json)"
Cohesion: 0.04
Nodes (47): dependencies, @anthropic-ai/sdk, @base-ui/react, bcryptjs, class-variance-authority, clsx, date-holidays, @dnd-kit/core (+39 more)

### Community 4 - "Sponsored Brands Upload - Campaign Data"
Cohesion: 0.15
Nodes (23): GET(), ICONS, NotificationsPanel(), parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount() (+15 more)

### Community 5 - "shadcn/ui Component Registry Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 6 - "PPC Schedule AI Import"
Cohesion: 0.08
Nodes (69): AdsBulkGeneratorPage(), PriorityBadge(), priorityBadgeClass(), StaffProfileView(), TaskSubmit, createBrand(), createKeywordTheme(), createVideoAsset() (+61 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.05
Nodes (31): PlaceholderPage(), sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), adsBulkGenerator, advertisements (+23 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.05
Nodes (75): RegionPicker(), RegionTag(), applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PriceType (+67 more)

### Community 10 - "utils.ts"
Cohesion: 0.07
Nodes (57): WorkflowDiagram(), DeleteFileDialog(), fromForm(), LANG_KEYS, Save, SaveFooter(), Section, STEP_FIELDS (+49 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.10
Nodes (19): PasswordField(), SettingsPage(), JobRoleEditor(), DashboardLink(), LoginForm(), AccountSelect(), PersonRow(), NodeBox() (+11 more)

### Community 13 - "Root Layout"
Cohesion: 0.16
Nodes (19): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), Section() (+11 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (39): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+31 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.10
Nodes (50): DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), TopDialog(), useAccountForName() (+42 more)

### Community 25 - "projects.ts"
Cohesion: 0.14
Nodes (23): AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile, CAMPAIGN_MEDIA, createSbAdGroup() (+15 more)

### Community 26 - "page.tsx"
Cohesion: 0.07
Nodes (45): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+37 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.18
Nodes (17): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+9 more)

### Community 42 - "projects.ts"
Cohesion: 0.15
Nodes (31): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, ComposeDialog(), MODE_LABEL, SendResult, splitAddresses(), PingButton() (+23 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.11
Nodes (30): PortalLayout(), foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf() (+22 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (58): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+50 more)

### Community 45 - "mail.ts"
Cohesion: 0.06
Nodes (79): ComposeDialogProps, CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, viewKey(), ThreadView() (+71 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.11
Nodes (30): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+22 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.11
Nodes (26): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), newBlock(), ProductBlock(), todayIso() (+18 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.13
Nodes (23): PartnersView(), withField(), cleanShortName(), createPartner(), deletePartner(), friendlyError(), listPartners(), movePartner() (+15 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.06
Nodes (60): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+52 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.21
Nodes (16): ManageAccessDialog(), SearchResults(), toResult(), TaskFormDialog(), TeamPage(), getStaffDirectory(), MONTH_WEEK_OPTIONS, toDateKey() (+8 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.07
Nodes (31): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), TrendsLayout() (+23 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.16
Nodes (31): CalendarSidebar(), DeleteScopeDialog(), NameCalendarDialog(), UpcomingPanel(), WeekView(), WEEKDAY_INITIALS, YearView(), CalendarPage() (+23 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.25
Nodes (15): ListingCard(), LengthBar(), ListingSheet(), ListingTable(), AmazonImg(), BAND_BG, BAND_TEXT, CheckChip() (+7 more)

### Community 56 - "session.ts"
Cohesion: 0.09
Nodes (38): POST(), POST(), inter, metadata, RootLayout(), LoginPage(), DashboardPage(), OrgChartPage() (+30 more)

### Community 57 - "page.tsx"
Cohesion: 0.15
Nodes (10): ChatPanel(), markdownComponents, Tab, LevelFilter, skillText(), StaffSkillsView(), SummaryTile(), SegmentedControl() (+2 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.13
Nodes (16): BulkNotesDialog(), BULK_NOTE_COLUMNS, clamp01(), DEFAULT_LIMITS, isMismatchKind(), LISTING_ALERT_KINDS, LISTING_SORT_DEFAULT_DIR, LISTING_SORTS (+8 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.11
Nodes (26): SearchableSelect(), PageGuideButton(), AlertDialogMedia(), AlertDialogOverlay(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup() (+18 more)

### Community 60 - "nav.ts"
Cohesion: 0.10
Nodes (29): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+21 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.19
Nodes (10): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode (+2 more)

### Community 62 - "page.tsx"
Cohesion: 0.11
Nodes (41): AddPriceDialog(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView(), addProductPrice(), cleanDetails() (+33 more)

### Community 63 - "build.ts"
Cohesion: 0.17
Nodes (14): Row, Align, BulletRatio(), Count(), ListingTableRow, Ratio(), SortState, Th() (+6 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.15
Nodes (19): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+11 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.12
Nodes (24): createSkill(), requireSkillsEditor(), Result, setStaffSkillLevel(), StaffSkillsView, tr(), en, zh (+16 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.11
Nodes (29): ActionResult, BrandLibraryItem, BrandLibrarySection(), Step, Block, BlockMode, Option, STEPS (+21 more)

### Community 67 - "layout.tsx"
Cohesion: 0.29
Nodes (9): BaseCampaignInput, budgetFor(), buildSponsoredBrandsBulk(), dedupeKeywords(), emptyRow(), HEADER, SHEET_NAME, toAmazonDate() (+1 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.16
Nodes (20): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, ListingScoreOverview, NOTE_COLUMN_LABELS, NoteColumn (+12 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.19
Nodes (16): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+8 more)

### Community 70 - "nav.tsx"
Cohesion: 0.17
Nodes (19): LanguageCard(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText() (+11 more)

### Community 71 - "useT"
Cohesion: 0.52
Nodes (4): workflowAccess(), GET(), POST(), isValidScope()

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.06
Nodes (60): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+52 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.13
Nodes (18): Result, AccessibleCalendar, CalendarMember, CalendarTask, TaskInput, TaskUpdate, CalendarMemberRole, CalendarRole (+10 more)

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.12
Nodes (20): AlertActions(), AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow() (+12 more)

## Knowledge Gaps
- **369 isolated node(s):** `StaffMember`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem`, `Step` (+364 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `PPC Top-Up Automation`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `page.tsx`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `dashboard-access-grid.tsx`, `alert-change.tsx`, `fba-fee-tracker-view.tsx`, `listing-sheet.tsx`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Why does `getSession()` connect `calendar.ts` to `PPC Top-Up Automation`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `product-block.tsx`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `sp-api.ts`, `page.tsx`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `server.ts`, `permissions.ts`, `fba-fee-calculator.ts`, `session.ts`, `page.tsx`, `marketplaces.ts`, `listing-score.ts`, `staff-drilldown.tsx`, `useT`, `fba-fee-tracker-view.tsx`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `PPC Schedule AI Import` to `calendar.ts`, `PPC Top-Up Automation`, `marketplaces.ts`, `listing-score.ts`, `Sponsored Brands Upload - Campaign Data`, `useT`, `fba-fee-tracker-view.tsx`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `page-header.tsx`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `session.ts`, `sp-api.ts`, `page.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **What connects `StaffMember`, `SCOPE_CURRENCY`, `ActionResult` to the rest of the system?**
  _372 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12704174228675136 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.0527868343424934 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._