# Graph Report - LaLaGreen-Automation-Portal  (2026-11-27)

## Corpus Check
- 254 files · ~208,395 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2031 nodes · 6775 edges · 92 communities (70 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c6ad5218`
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
- fba-fee-tracker-view.tsx
- task-form-dialog.tsx
- page-header.tsx
- session.ts
- task-form-dialog.tsx
- page.tsx
- listing-sheet.tsx
- fba-fee-calculator.ts
- page.tsx
- staff-profile.ts
- price-change-plans.ts
- devDependencies
- vercel.json
- canManageProfiles
- package.json
- page.tsx
- getT
- build.ts
- listing-score-view.tsx
- price-change-plans.ts
- config.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 219 edges
2. `createServiceClient()` - 160 edges
3. `getSession()` - 133 edges
4. `createClient()` - 94 edges
5. `useT()` - 90 edges
6. `requireItemEdit()` - 55 edges
7. `assertItemAccess()` - 48 edges
8. `Button()` - 44 edges
9. `useCanEdit()` - 43 edges
10. `getT()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `SearchableSelect()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/ads-bulk-generator/searchable-select.tsx → lib/utils.ts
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
Cohesion: 0.19
Nodes (17): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+9 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.06
Nodes (88): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+80 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.17
Nodes (22): SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage(), changeOwnPassword(), createStaffMember(), deleteStaffMember(), getCurrentUser() (+14 more)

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
Cohesion: 0.07
Nodes (55): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+47 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.08
Nodes (25): BroadcastCandidate, UpcomingEvent, UpcomingTask, PlaceholderPage(), advertisements, BASE_PATHS, calendar, defineNavItem() (+17 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.12
Nodes (32): fetchSkuDetail(), fetchSkuPricing(), requireStaff(), marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk() (+24 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (46): WorkflowDiagram(), DeleteFileDialog(), TeamEditDialog(), UploadDialog(), EditStepButton(), FileList(), fill(), Segmented() (+38 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.11
Nodes (60): AccessibleCalendar, AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), CalendarMember, copyTaskToDates(), createCalendar() (+52 more)

### Community 13 - "Root Layout"
Cohesion: 0.13
Nodes (21): SCOPE_CURRENCY, ActionResult, BrandLibraryItem, ProductBlock(), toLines(), Option, SearchableSelect(), ChatPanel() (+13 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (40): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+32 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.10
Nodes (32): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), PersonRow() (+24 more)

### Community 25 - "projects.ts"
Cohesion: 0.13
Nodes (28): budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile (+20 more)

### Community 26 - "page.tsx"
Cohesion: 0.15
Nodes (20): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+12 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.10
Nodes (9): OrgChartPage(), ViewOnlyBadge(), PageHeader(), fbaFeeTracker, listingScore, newProductLaunchWorkflow, partners, products (+1 more)

### Community 42 - "projects.ts"
Cohesion: 0.14
Nodes (32): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, fromForm(), LANG_KEYS, Save, Section, STEP_FIELDS (+24 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.12
Nodes (28): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+20 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.06
Nodes (55): money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPES, sgtDate(), addInto() (+47 more)

### Community 45 - "mail.ts"
Cohesion: 0.10
Nodes (29): RFC-5322, buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages() (+21 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.12
Nodes (26): Row, FeeAlert, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory() (+18 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.22
Nodes (11): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block, BlockMode, newBlock() (+3 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.14
Nodes (27): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+19 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.24
Nodes (10): ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION, THEMES, TooltipNameType (+2 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.17
Nodes (27): addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku(), detectColumnHeuristically(), detectColumnWithAi() (+19 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.09
Nodes (32): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+24 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.07
Nodes (85): CalendarSidebar(), DayTasksDialog(), DayView(), DeleteScopeDialog(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS (+77 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.11
Nodes (31): cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), findSentMailbox(), findTrashMailbox(), folderPath(), getMailMessageImpl(), getMailThreadImpl() (+23 more)

### Community 56 - "session.ts"
Cohesion: 0.15
Nodes (24): workflowAccess(), GET(), POST(), DashboardPage(), PortalLayout(), DashboardLink(), Topbar(), sendBroadcast() (+16 more)

### Community 57 - "page.tsx"
Cohesion: 0.31
Nodes (8): ManageAccessDialog(), sendAiChatMessage(), getStaffDirectory(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.20
Nodes (21): AdsBulkGeneratorPage(), Step, Brand, BrandLogo, createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset() (+13 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.10
Nodes (28): FeeBreakdownBody(), StatTile(), BrandLibrarySection(), PingCandidate, PingResult, announceNotificationsChanged(), Avatar(), AvatarBadge() (+20 more)

### Community 60 - "nav.ts"
Cohesion: 0.14
Nodes (20): UPLOADABLE_COUNTRIES, UploadResponse, Asset, Block, Brand, newBlock(), Preset, ProductBlock() (+12 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.22
Nodes (17): imagesMissing(), ListingCard(), LengthBar(), ListingSheet(), ListingTable(), AmazonImg(), BAND_BG, BAND_TEXT (+9 more)

### Community 62 - "page.tsx"
Cohesion: 0.10
Nodes (45): SkuDetailDialog(), useCanEdit(), AddPriceDialog(), DetailSelect(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow() (+37 more)

### Community 63 - "build.ts"
Cohesion: 0.17
Nodes (14): Row, Align, BulletRatio(), Count(), ListingTableRow, Ratio(), SortState, Th() (+6 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.15
Nodes (20): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+12 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.19
Nodes (16): createSkill(), Result, setStaffSkillLevel(), StaffSkillsView, tr(), Vars, Role, SessionPayload (+8 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.13
Nodes (20): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+12 more)

### Community 67 - "layout.tsx"
Cohesion: 0.17
Nodes (17): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, BaseCampaignInput, budgetFor() (+9 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.17
Nodes (19): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, ListingScoreOverview, NOTE_COLUMN_LABELS, NoteColumn (+11 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.10
Nodes (41): NO_VIEW_PRESETS, PageAccessPage(), AccessRow(), accessSummary(), EMPTY_ACCESS, LEVEL_RANK, ManageUsersPage(), StaffMember (+33 more)

### Community 70 - "nav.tsx"
Cohesion: 0.28
Nodes (21): COUNTRIES, createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset() (+13 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.05
Nodes (58): Row, BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, FeeSnapshot (+50 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.09
Nodes (30): LanguageCard(), PasswordField(), BroadcastButton(), PingButton(), PriorityChip(), SaveFooter(), PageGuideButton(), PageGuideDialog() (+22 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.20
Nodes (13): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+5 more)

### Community 75 - "session.ts"
Cohesion: 0.25
Nodes (12): POST(), POST(), toLocale(), setLocaleCookie(), toRole(), clearSessionCookie(), getSecretKey(), setSessionCookie() (+4 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.26
Nodes (21): OrgChartView(), cleanText(), deleteOrgDepartment(), deleteOrgNode(), deleteOrgPerson(), moveOrgDepartment(), moveOrgNode(), personError() (+13 more)

### Community 77 - "page.tsx"
Cohesion: 0.10
Nodes (23): MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker(), RegionTag(), Sheet() (+15 more)

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.09
Nodes (30): AlertActions(), AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow() (+22 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "page.tsx"
Cohesion: 0.14
Nodes (24): GET(), useRelativeTime(), ICONS, NotificationsPanel(), parseCount(), parseList(), useNotifications(), usePoll() (+16 more)

### Community 82 - "staff-profile.ts"
Cohesion: 0.34
Nodes (14): compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError(), removeFunctionalManager(), removeTeamMember() (+6 more)

### Community 83 - "price-change-plans.ts"
Cohesion: 0.29
Nodes (5): MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS

### Community 84 - "devDependencies"
Cohesion: 0.24
Nodes (11): I18nProvider(), en, zh, DICTIONARIES, createTranslator(), DeepStrings, format(), lookup() (+3 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 91 - "page.tsx"
Cohesion: 0.15
Nodes (15): STEPS, WizardStep, AssetsSection(), BrandsSection(), KeywordGarageSection(), CampaignProduct, listBrands(), listKeywordThemes() (+7 more)

### Community 93 - "getT"
Cohesion: 0.21
Nodes (12): POST(), inter, metadata, RootLayout(), LoginPage(), CORE_VALUES, CoreValue, CoreValues() (+4 more)

### Community 94 - "build.ts"
Cohesion: 0.25
Nodes (13): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+5 more)

### Community 95 - "listing-score-view.tsx"
Cohesion: 0.19
Nodes (10): BANDS, compareRows(), Filter, ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode, BulkNotesDialog() (+2 more)

### Community 96 - "price-change-plans.ts"
Cohesion: 0.27
Nodes (12): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PricePlan, PriceType, requirePageEdit() (+4 more)

### Community 97 - "config.ts"
Cohesion: 0.47
Nodes (3): Locale, LOCALE_LABELS, LOCALE_TAGS

## Knowledge Gaps
- **380 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `LEVEL_RANK`, `SCOPE_CURRENCY`, `ActionResult` (+375 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `Root Layout`, `sp-api.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `dashboard-access-grid.tsx`, `alert-change.tsx`, `staff-drilldown.tsx`, `nav.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `task-form-dialog.tsx`, `page.tsx`, `listing-sheet.tsx`, `fba-fee-calculator.ts`, `page.tsx`, `staff-profile.ts`, `page.tsx`, `listing-score-view.tsx`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Why does `getSession()` connect `session.ts` to `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `product-block.tsx`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `server.ts`, `permissions.ts`, `getStaffDirectory`, `page.tsx`, `fba-fee-tracker-constants.ts`, `page.tsx`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `page.tsx`, `staff-profile.ts`, `page.tsx`, `price-change-plans.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `nav.tsx` to `PPC Top-Up Automation`, `PPC Schedule AI Import`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `page-header.tsx`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `permissions.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `page.tsx`, `marketplaces.ts`, `listing-score.ts`, `staff-drilldown.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page.tsx`, `staff-profile.ts`, `getT`, `price-change-plans.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `LEVEL_RANK` to the rest of the system?**
  _383 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05998835177635411 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Should `Sponsored Brands Upload - Campaign Data` be split into smaller, more focused modules?**
  _Cohesion score 0.1225296442687747 - nodes in this community are weakly interconnected._