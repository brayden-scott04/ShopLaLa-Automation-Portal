# Graph Report - LaLaGreen-Automation-Portal  (2026-11-27)

## Corpus Check
- 247 files · ~198,323 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1939 nodes · 6341 edges · 82 communities (60 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.54)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8c3083de`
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
- server.ts
- getT
- page-header.tsx
- task-form-dialog.tsx
- ppc-top-up-chart.tsx
- listing-sheet.tsx
- addDays
- listing-table.tsx
- vercel.json

## God Nodes (most connected - your core abstractions)
1. `cn()` - 202 edges
2. `createServiceClient()` - 160 edges
3. `getSession()` - 128 edges
4. `createClient()` - 93 edges
5. `useT()` - 84 edges
6. `assertItemAccess()` - 49 edges
7. `Button()` - 43 edges
8. `getT()` - 30 edges
9. `getMyPermissions()` - 29 edges
10. `Skeleton()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `SearchableSelect()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/ads-bulk-generator/searchable-select.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (82 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.13
Nodes (55): sendBroadcast(), AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createTask(), deleteCalendar() (+47 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.06
Nodes (85): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+77 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.14
Nodes (27): StaffMember, SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage(), changeOwnPassword(), createStaffMember(), deleteStaffMember() (+19 more)

### Community 3 - "Package Dependencies (package.json)"
Cohesion: 0.04
Nodes (47): dependencies, @anthropic-ai/sdk, @base-ui/react, bcryptjs, class-variance-authority, clsx, date-holidays, @dnd-kit/core (+39 more)

### Community 4 - "Sponsored Brands Upload - Campaign Data"
Cohesion: 0.08
Nodes (49): GET(), ICONS, NotificationsPanel(), announceNotificationsChanged(), parseCount(), parseList(), useNotifications(), usePoll() (+41 more)

### Community 5 - "shadcn/ui Component Registry Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 6 - "PPC Schedule AI Import"
Cohesion: 0.07
Nodes (66): ActionResult, BrandLibraryItem, BrandLibrarySection(), AdsBulkGeneratorPage(), Step, STEPS, WizardStep, AssetsSection() (+58 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (28): PageHeader(), PlaceholderPage(), ProductsView(), adsBulkGenerator, advertisements, BASE_PATHS, companyInbox, defineNavItem() (+20 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.10
Nodes (41): MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker(), RegionTag(), addRegionsTo() (+33 more)

### Community 10 - "utils.ts"
Cohesion: 0.14
Nodes (21): WorkflowDiagram(), DeleteFileDialog(), StepEditDialog(), TeamEditDialog(), toForm(), UploadDialog(), EditStepButton(), FileList() (+13 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.07
Nodes (41): FeeBreakdownBody(), SCOPE_CURRENCY, StatTile(), AlertRankCell(), CategoryRank, Delta(), Filter, KIND_SEVERITY (+33 more)

### Community 13 - "Root Layout"
Cohesion: 0.16
Nodes (33): StaffDrilldown(), Tab, PriorityBadge(), priorityBadgeClass(), StaffProfileView(), TaskSubmit, addFunctionalManager(), addTeamMember() (+25 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (39): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+31 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.07
Nodes (65): PortalLayout(), PasswordField(), DashboardLink(), SaveFooter(), AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations() (+57 more)

### Community 25 - "projects.ts"
Cohesion: 0.08
Nodes (45): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+37 more)

### Community 26 - "page.tsx"
Cohesion: 0.15
Nodes (20): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+12 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.05
Nodes (58): Row, BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, FeeAlert (+50 more)

### Community 42 - "projects.ts"
Cohesion: 0.19
Nodes (24): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, ComposeDialog(), MODE_LABEL, SendResult, splitAddresses(), BulkNotesDialog() (+16 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.13
Nodes (25): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+17 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.06
Nodes (54): money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPES, sgtDate(), addInto() (+46 more)

### Community 45 - "mail.ts"
Cohesion: 0.06
Nodes (79): ComposeDialogProps, CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, viewKey(), ThreadView() (+71 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.16
Nodes (19): AsinDetail(), Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory() (+11 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.14
Nodes (28): marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk(), credentialsFor(), extractFeaturedPricing(), extractOfferPrice() (+20 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.13
Nodes (23): PartnersView(), withField(), cleanShortName(), createPartner(), deletePartner(), friendlyError(), listPartners(), movePartner() (+15 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.10
Nodes (33): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+25 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.13
Nodes (15): ManageAccessDialog(), BroadcastCandidate, PriorityChip(), UpcomingEvent, UpcomingTask, sendAiChatMessage(), getStaffDirectory(), ChatMessage (+7 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (27): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+19 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.17
Nodes (24): DeleteScopeDialog(), NameCalendarDialog(), WEEKDAY_INITIALS, YearView(), CalendarPage(), isViewMode(), monthAnchor(), rangeFor() (+16 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.23
Nodes (16): imagesMissing(), ListingCard(), LengthBar(), ListingSheet(), ListingTable(), AmazonImg(), BAND_BG, BAND_TEXT (+8 more)

### Community 56 - "session.ts"
Cohesion: 0.23
Nodes (13): POST(), POST(), toLocale(), setLocaleCookie(), toRole(), clearSessionCookie(), getSecretKey(), SessionPayload (+5 more)

### Community 57 - "page.tsx"
Cohesion: 0.17
Nodes (11): Block, BlockMode, ProductBlock(), todayIso(), toLines(), Option, SearchableSelect(), ChatPanel() (+3 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.20
Nodes (21): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, Result, Section() (+13 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.11
Nodes (27): CalendarSidebar(), BroadcastButton(), AlertDialogMedia(), AlertDialogOverlay(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup() (+19 more)

### Community 60 - "nav.ts"
Cohesion: 0.09
Nodes (34): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), newBlock(), UPLOADABLE_COUNTRIES, UploadResponse (+26 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.50
Nodes (4): compareRows(), ListingScoreView(), OPPORTUNITIES, relativeTime()

### Community 62 - "page.tsx"
Cohesion: 0.11
Nodes (40): AddPriceDialog(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), addProductPrice(), cleanDetails(), cleanPrice() (+32 more)

### Community 63 - "build.ts"
Cohesion: 0.16
Nodes (17): ARROWS, bilingualLines, CardBox, CARDS, LANES, lines, PHASES, sections (+9 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.14
Nodes (22): accessSummary(), ManageUsersPage(), AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts (+14 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.22
Nodes (15): createSkill(), requireSkillsEditor(), Result, setStaffSkillLevel(), StaffSkillsView, tr(), Role, Skill (+7 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.23
Nodes (14): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+6 more)

### Community 67 - "layout.tsx"
Cohesion: 0.12
Nodes (25): inter, metadata, RootLayout(), LoginPage(), OrgChartPage(), CORE_VALUES, CoreValue, CoreValues() (+17 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.15
Nodes (20): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+12 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.17
Nodes (19): workflowAccess(), GET(), POST(), POST(), DashboardPage(), deleteWorkflowFile(), getWorkflow(), requireEditor() (+11 more)

### Community 70 - "nav.tsx"
Cohesion: 0.22
Nodes (15): LanguageCard(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText() (+7 more)

### Community 71 - "useT"
Cohesion: 0.18
Nodes (10): MarketplaceOptions(), formatPrice(), SkuDetailDialog(), formatMoney(), MARKETPLACE_CODES, MARKETPLACE_IDS, marketplacesByRegion(), Region (+2 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.10
Nodes (30): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+22 more)

### Community 73 - "server.ts"
Cohesion: 0.29
Nodes (11): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PricePlan, PriceType, requirePlanAccess() (+3 more)

### Community 74 - "getT"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 75 - "page-header.tsx"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.12
Nodes (17): AccessibleCalendar, CalendarMember, CalendarSummary, TaskInput, TaskUpdate, CalendarMemberRole, CalendarRole, FIXED_CALENDAR_COLORS (+9 more)

### Community 77 - "ppc-top-up-chart.tsx"
Cohesion: 0.50
Nodes (4): buildRows(), rankText(), relativeTime(), TrendsView()

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.09
Nodes (30): AlertActions(), AlertChange(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow(), norm() (+22 more)

### Community 81 - "addDays"
Cohesion: 0.29
Nodes (17): formatDate(), SearchResults(), toResult(), TaskFormDialog(), MONTH_WEEK_OPTIONS, addDays(), diffDays(), fromDateKey() (+9 more)

### Community 84 - "listing-table.tsx"
Cohesion: 0.15
Nodes (17): Row, Align, BulletRatio(), Count(), ListingTableRow, Ratio(), SortState, Th() (+9 more)

## Knowledge Gaps
- **367 isolated node(s):** `StaffMember`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem`, `Step` (+362 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `product-block.tsx`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `getStaffDirectory`, `page.tsx`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `dashboard-access-grid.tsx`, `fba-fee-tracker-view.tsx`, `ppc-top-up-chart.tsx`, `listing-sheet.tsx`, `addDays`, `listing-table.tsx`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Why does `getSession()` connect `calendar.ts` to `PPC Top-Up Automation`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `build.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `server.ts`, `permissions.ts`, `fba-fee-calculator.ts`, `session.ts`, `page.tsx`, `marketplaces.ts`, `listing-score.ts`, `staff-drilldown.tsx`, `server.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Why does `createClient()` connect `calendar.ts` to `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `Root Layout`, `sp-api.ts`, `projects.ts`, `build.ts`, `page-header.tsx`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `server.ts`, `permissions.ts`, `session.ts`, `page.tsx`, `marketplaces.ts`, `listing-score.ts`, `staff-drilldown.tsx`, `fba-fee-tracker-view.tsx`, `server.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **What connects `StaffMember`, `SCOPE_CURRENCY`, `ActionResult` to the rest of the system?**
  _370 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1318181818181818 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.06349206349206349 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.1350806451612903 - nodes in this community are weakly interconnected._