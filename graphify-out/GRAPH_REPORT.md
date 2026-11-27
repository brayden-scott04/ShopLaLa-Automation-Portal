# Graph Report - LaLaGreen-Automation-Portal  (2026-11-27)

## Corpus Check
- 252 files · ~207,086 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2010 nodes · 6686 edges · 91 communities (69 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `21d1a00e`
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
- staff-skills-view.tsx
- fba-fee-calculator.ts
- page.tsx
- staff-profile.ts
- price-change-plans.ts
- devDependencies
- vercel.json
- npl-workflow.ts
- canManageProfiles
- package.json
- fba-fee-tracker-constants.ts
- canManageProfiles

## God Nodes (most connected - your core abstractions)
1. `cn()` - 217 edges
2. `createServiceClient()` - 157 edges
3. `getSession()` - 131 edges
4. `createClient()` - 94 edges
5. `useT()` - 88 edges
6. `requireItemEdit()` - 55 edges
7. `assertItemAccess()` - 48 edges
8. `Button()` - 44 edges
9. `useCanEdit()` - 43 edges
10. `getT()` - 34 edges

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

## Communities (91 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.16
Nodes (21): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+13 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (99): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+91 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.15
Nodes (21): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), Section() (+13 more)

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
Nodes (57): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+49 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.10
Nodes (17): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, defineNavItem(), finance, goalVsPerformance (+9 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.11
Nodes (28): marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS, callSpApi(), callSpApiJson() (+20 more)

### Community 10 - "utils.ts"
Cohesion: 0.16
Nodes (20): WorkflowDiagram(), DeleteFileDialog(), StepEditDialog(), TeamEditDialog(), toForm(), UploadDialog(), EditStepButton(), FileList() (+12 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.11
Nodes (65): DashboardPage(), ManageAccessDialog(), sendBroadcast(), AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), CalendarMember (+57 more)

### Community 13 - "Root Layout"
Cohesion: 0.11
Nodes (40): ActionResult, BrandLibraryItem, BrandLibrarySection(), distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle() (+32 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (40): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+32 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (39): LanguageCard(), PasswordField(), SaveFooter(), AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog() (+31 more)

### Community 25 - "projects.ts"
Cohesion: 0.08
Nodes (45): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+37 more)

### Community 26 - "page.tsx"
Cohesion: 0.08
Nodes (36): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+28 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.33
Nodes (12): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), useRelativeTime() (+4 more)

### Community 42 - "projects.ts"
Cohesion: 0.23
Nodes (16): SCOPE_CURRENCY, SCOPE_OPTIONS, PingCandidate, PingResult, announceNotificationsChanged(), markdownComponents, Button(), buttonVariants (+8 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.11
Nodes (30): parseCount(), useUnreadCount(), foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection() (+22 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.06
Nodes (55): money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPES, sgtDate(), addInto() (+47 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (35): RFC-5322, buildRawMessage(), cachedFetchMessages(), cachedRecentEnvelopes(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText() (+27 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.18
Nodes (18): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+10 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.07
Nodes (65): AdsBulkGeneratorPage(), PartnersView(), withField(), createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme() (+57 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.13
Nodes (17): Option, SearchableSelect(), ChatPanel(), markdownComponents, LoginForm(), TaskFormInner(), todayLocal(), CharCount() (+9 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.13
Nodes (22): ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedSkuSheet, detectStatusColumnHeuristically(), ExistingAmazonSku, extractSkusFromSheet() (+14 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.09
Nodes (33): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+25 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.14
Nodes (39): DeleteScopeDialog(), NameCalendarDialog(), SearchResults(), toResult(), UpcomingPanel(), WeekView(), WEEKDAY_INITIALS, YearView() (+31 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.14
Nodes (25): connectionErrorMessage(), dropPooled(), findTrashMailbox(), folderPath(), getMailMessageImpl(), getMailThreadImpl(), getTitanEmail(), getTitanThread() (+17 more)

### Community 56 - "session.ts"
Cohesion: 0.29
Nodes (10): workflowAccess(), GET(), POST(), POST(), requireViewer(), isValidScope(), WorkflowFile, getMyPermissions (+2 more)

### Community 57 - "page.tsx"
Cohesion: 0.33
Nodes (7): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), NAV_GROUPS, SUBGROUP_LABELS

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.12
Nodes (21): Result, WEEKDAY_FULL, WEEKDAY_SHORT, PingButton(), AccessibleCalendar, CalendarSummary, CalendarTask, TaskInput (+13 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.10
Nodes (27): FeeBreakdownBody(), StatTile(), CalendarSidebar(), BroadcastButton(), TaskPriorityPill(), Avatar(), AvatarBadge(), AvatarFallback() (+19 more)

### Community 60 - "nav.ts"
Cohesion: 0.08
Nodes (43): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+35 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.05
Nodes (90): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+82 more)

### Community 62 - "page.tsx"
Cohesion: 0.10
Nodes (44): SkuDetailDialog(), AddPriceDialog(), DetailSelect(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView() (+36 more)

### Community 63 - "build.ts"
Cohesion: 0.12
Nodes (7): PageHeader(), fbaFeeTracker, listingScore, newProductLaunchWorkflow, partners, products, trends

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.15
Nodes (16): DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout(), SortableTile() (+8 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.23
Nodes (14): createSkill(), requireSkillsEditor(), Result, setStaffSkillLevel(), StaffSkillsView, tr(), Skill, SKILL_LEVEL_BADGE (+6 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.13
Nodes (20): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+12 more)

### Community 67 - "layout.tsx"
Cohesion: 0.31
Nodes (14): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), deleteSku(), fetchAmazonMissingSkus(), readAllSkusOrdered() (+6 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.28
Nodes (20): cleanText(), deleteOrgDepartment(), deleteOrgNode(), deleteOrgPerson(), moveOrgDepartment(), moveOrgNode(), personError(), requireEditor() (+12 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.10
Nodes (38): AccessRow(), accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, SettingsPage(), DirectoryEntry, JobRoleEditor() (+30 more)

### Community 70 - "nav.tsx"
Cohesion: 0.17
Nodes (18): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+10 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.39
Nodes (8): fetchSkuDetail(), fetchSkuPricing(), requireStaff(), asNumber(), extractOfferPrice(), extractStringAttr(), firstAttr(), getSkuDetail()

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.17
Nodes (20): BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, getFbaFeeOverview(), getSkuFeeHistory() (+12 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.50
Nodes (3): PortalLayout(), DashboardLink(), Topbar()

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.22
Nodes (14): POST(), POST(), toLocale(), setLocaleCookie(), Role, toRole(), clearSessionCookie(), getSecretKey() (+6 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.15
Nodes (18): ARROWS, bilingualLines, CardBox, CARDS, LANES, lines, PHASES, sections (+10 more)

### Community 77 - "page.tsx"
Cohesion: 0.27
Nodes (12): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PricePlan, PriceType, requirePageEdit() (+4 more)

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.26
Nodes (12): AccessItem, localizeNavGroup(), localizeNavItem(), NAV_TEXT_KEYS, NavText(), useLocalizedNav(), useSubgroupLabel(), Translator (+4 more)

### Community 79 - "staff-skills-view.tsx"
Cohesion: 0.21
Nodes (8): AddSkillDialog(), LevelBadge(), LevelFilter, LevelPicker(), skillText(), StaffSkillsView(), SummaryTile(), Skeleton()

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "page.tsx"
Cohesion: 0.15
Nodes (21): GET(), ICONS, NotificationsPanel(), parseList(), useNotifications(), usePoll(), countUnread(), getUnreadNotificationCount() (+13 more)

### Community 82 - "staff-profile.ts"
Cohesion: 0.19
Nodes (20): StaffDrilldown(), Tab, compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError() (+12 more)

### Community 83 - "price-change-plans.ts"
Cohesion: 0.33
Nodes (7): LoginPage(), OrgChartPage(), CORE_VALUES, CoreValue, CoreValues(), getLocale(), getT()

### Community 84 - "devDependencies"
Cohesion: 0.12
Nodes (21): inter, metadata, RootLayout(), I18nContext, I18nProvider(), useI18n(), Locale, LOCALE_LABELS (+13 more)

### Community 86 - "npl-workflow.ts"
Cohesion: 0.28
Nodes (8): deleteWorkflowFile(), requireEditor(), Result, saveWorkflowContent(), SECTION, WorkflowContent, workflowContentSchema, WorkflowData

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 89 - "fba-fee-tracker-constants.ts"
Cohesion: 0.29
Nodes (7): FeeAlert, ALERT_CAUSES, ALERT_KIND_LABELS, ALERT_KINDS, ALERT_STATUS_LABELS, AlertCause, AlertKind

### Community 90 - "canManageProfiles"
Cohesion: 0.48
Nodes (6): getPageGuide(), normalizePath(), PageGuide, Result, savePageGuide(), canManageProfiles()

## Knowledge Gaps
- **376 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+371 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `Root Layout`, `sp-api.ts`, `page.tsx`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `alert-change.tsx`, `staff-drilldown.tsx`, `page-header.tsx`, `task-form-dialog.tsx`, `staff-skills-view.tsx`, `fba-fee-calculator.ts`, `page.tsx`, `staff-profile.ts`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Why does `getSession()` connect `Sponsored Brands Bulk XLSX Builder` to `PPC Top-Up Automation`, `PPC Schedule AI Import`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `server.ts`, `permissions.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `page.tsx`, `staff-profile.ts`, `npl-workflow.ts`, `canManageProfiles`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `fba-fee-tracker.ts` to `PPC Top-Up Automation`, `PPC Schedule AI Import`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `page-header.tsx`, `fba-fee-calculator.ts`, `session.ts`, `marketplaces.ts`, `page.tsx`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `page.tsx`, `page.tsx`, `staff-profile.ts`, `npl-workflow.ts`, `canManageProfiles`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _379 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05156369183829138 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Should `Sponsored Brands Upload - Campaign Data` be split into smaller, more focused modules?**
  _Cohesion score 0.1225296442687747 - nodes in this community are weakly interconnected._