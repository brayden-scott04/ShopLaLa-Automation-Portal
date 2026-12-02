# Graph Report - LaLaGreen-Automation-Portal  (2026-11-28)

## Corpus Check
- 252 files · ~207,280 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2012 nodes · 6691 edges · 97 communities (74 shown, 23 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `422f65a4`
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
- listing-table.tsx
- page.tsx
- package.json
- page.tsx
- useCanEdit
- staff-drilldown.tsx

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

## Communities (97 total, 23 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.06
Nodes (60): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+52 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (100): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+92 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.14
Nodes (23): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, Section(), TaskCard() (+15 more)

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
Nodes (56): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+48 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.11
Nodes (14): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, defineNavItem(), finance, goalVsPerformance (+6 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.12
Nodes (32): fetchSkuDetail(), fetchSkuPricing(), requireStaff(), marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk() (+24 more)

### Community 10 - "utils.ts"
Cohesion: 0.07
Nodes (52): workflowAccess(), GET(), POST(), WorkflowDiagram(), DeleteFileDialog(), TeamEditDialog(), UploadDialog(), EditStepButton() (+44 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.13
Nodes (59): POST(), AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createCalendar(), createTask() (+51 more)

### Community 13 - "Root Layout"
Cohesion: 0.16
Nodes (17): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block, BlockMode, newBlock() (+9 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (40): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+32 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.08
Nodes (31): LanguageCard(), PasswordField(), LoginForm(), PriorityChip(), SaveFooter(), AccountSelect(), DepartmentDialog(), LabelsDialog() (+23 more)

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
Cohesion: 0.27
Nodes (14): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), useRelativeTime() (+6 more)

### Community 42 - "projects.ts"
Cohesion: 0.08
Nodes (32): AlertActions(), AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow() (+24 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.12
Nodes (29): parseCount(), useUnreadCount(), foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection() (+21 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (59): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+51 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (35): RFC-5322, buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages() (+27 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.16
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.28
Nodes (21): COUNTRIES, createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset() (+13 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.14
Nodes (27): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+19 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.16
Nodes (17): STEPS, WizardStep, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle() (+9 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.19
Nodes (25): addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku(), detectColumnHeuristically(), detectColumnWithAi() (+17 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (28): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+20 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.14
Nodes (41): DeleteScopeDialog(), NameCalendarDialog(), formatDate(), SearchResults(), toResult(), TaskFormDialog(), WeekView(), WEEKDAY_INITIALS (+33 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.13
Nodes (27): cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), findSentMailbox(), findTrashMailbox(), folderPath(), getMailThreadImpl(), getRepliedUidsImpl() (+19 more)

### Community 56 - "session.ts"
Cohesion: 0.25
Nodes (18): AdsBulkGeneratorPage(), Step, BrandLogo, createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset(), deleteStoreUrl() (+10 more)

### Community 57 - "page.tsx"
Cohesion: 0.33
Nodes (7): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), NAV_GROUPS, SUBGROUP_LABELS

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.21
Nodes (11): Result, CalendarTask, TaskInput, TaskUpdate, RepeatRule, TaskColorKey, TaskException, EXCLUDED (+3 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.09
Nodes (26): SearchableSelect(), LengthBar(), SummaryTile(), AlertDialogMedia(), AlertDialogOverlay(), Avatar(), AvatarBadge(), AvatarFallback() (+18 more)

### Community 60 - "nav.ts"
Cohesion: 0.06
Nodes (78): Option, blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords() (+70 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.16
Nodes (26): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode (+18 more)

### Community 62 - "page.tsx"
Cohesion: 0.11
Nodes (43): SkuDetailDialog(), AddPriceDialog(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView(), addProductPrice() (+35 more)

### Community 63 - "build.ts"
Cohesion: 0.11
Nodes (8): ChatPanel(), PageHeader(), fbaFeeTracker, listingScore, newProductLaunchWorkflow, partners, products, trends

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.21
Nodes (15): createSkill(), Result, setStaffSkillLevel(), StaffSkillsView, tr(), Role, SessionPayload, Skill (+7 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.39
Nodes (6): SegmentedControl(), SegmentOption, Tabs(), TabsList(), tabsListVariants, TabsTrigger()

### Community 67 - "layout.tsx"
Cohesion: 0.09
Nodes (25): MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker() (+17 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.32
Nodes (18): cleanText(), deleteOrgDepartment(), deleteOrgNode(), deleteOrgPerson(), moveOrgDepartment(), moveOrgNode(), personError(), requireEditor() (+10 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.15
Nodes (16): AccessRow(), accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, ACCESS_LEVELS, EMPTY_PERMISSIONS, LEGACY_SECTIONS (+8 more)

### Community 70 - "nav.tsx"
Cohesion: 0.11
Nodes (31): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+23 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.19
Nodes (17): KIND_LABELS, knownLocations(), NodeDialog(), PeopleDialog(), TopDialog(), useAccountForName(), guessUsername(), ORG_LABEL_DEFAULTS (+9 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.24
Nodes (17): changeOwnPassword(), createStaffMember(), deleteStaffMember(), listStaff(), renameStaffMember(), requireAdmin(), requireAdminOrModerator(), resetPassword() (+9 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.21
Nodes (11): PortalLayout(), DashboardLink(), Sidebar(), Topbar(), ALL_ITEM_IDS, getItemAccess(), getMyPermissions, NO_VIEW_ONLY (+3 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.25
Nodes (12): POST(), POST(), toLocale(), setLocaleCookie(), toRole(), clearSessionCookie(), getSecretKey(), setSessionCookie() (+4 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.20
Nodes (11): ActionResult, BrandLibraryItem, BrandLibrarySection(), Sheet(), SheetClose(), SheetContent(), SheetDescription(), SheetFooter() (+3 more)

### Community 77 - "page.tsx"
Cohesion: 0.27
Nodes (12): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PricePlan, PriceType, requirePageEdit() (+4 more)

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.31
Nodes (9): localizeNavGroup(), localizeNavItem(), NAV_TEXT_KEYS, NavText(), Translator, NavGroup, NavItemInput, NavSubgroup (+1 more)

### Community 79 - "staff-skills-view.tsx"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "page.tsx"
Cohesion: 0.16
Nodes (21): GET(), ICONS, NotificationsPanel(), parseList(), useNotifications(), usePoll(), countUnread(), getUnreadNotificationCount() (+13 more)

### Community 82 - "staff-profile.ts"
Cohesion: 0.29
Nodes (16): compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError(), removeFunctionalManager(), removeTeamMember() (+8 more)

### Community 83 - "price-change-plans.ts"
Cohesion: 0.33
Nodes (7): LoginPage(), OrgChartPage(), CORE_VALUES, CoreValue, CoreValues(), getLocale(), getT()

### Community 84 - "devDependencies"
Cohesion: 0.22
Nodes (12): I18nProvider(), en, zh, DICTIONARIES, createTranslator(), DeepStrings, format(), lookup() (+4 more)

### Community 86 - "npl-workflow.ts"
Cohesion: 0.25
Nodes (7): inter, metadata, RootLayout(), Locale, LOCALE_LABELS, LOCALE_TAGS, getMessages()

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 89 - "fba-fee-tracker-constants.ts"
Cohesion: 0.11
Nodes (28): Row, ListingTableRow, bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, ListingScoreOverview (+20 more)

### Community 90 - "canManageProfiles"
Cohesion: 0.19
Nodes (13): DashboardPage(), sendBroadcast(), getOrgChart(), getPageGuide(), normalizePath(), PageGuide, Result, savePageGuide() (+5 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.20
Nodes (8): Align, BulletRatio(), Count(), Ratio(), SortState, Th(), ListingSort, SortDir

### Community 92 - "page.tsx"
Cohesion: 0.22
Nodes (8): BroadcastButton(), BroadcastCandidate, UpcomingEvent, UpcomingTask, PageGuideButton(), calendar, ppcTopUp, tasks

### Community 93 - "package.json"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 94 - "page.tsx"
Cohesion: 0.32
Nodes (7): ManageAccessDialog(), SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage(), getCurrentUser(), getStaffDirectory()

### Community 95 - "useCanEdit"
Cohesion: 0.33
Nodes (6): CalendarSidebar(), AssetsSection(), BrandsSection(), KeywordGarageSection(), useCanEdit(), DetailSelect()

## Knowledge Gaps
- **376 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+371 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `Root Layout`, `sp-api.ts`, `page.tsx`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `dashboard-access-grid.tsx`, `alert-change.tsx`, `staff-drilldown.tsx`, `nav.tsx`, `pricing-update.ts`, `task-form-dialog.tsx`, `page-header.tsx`, `task-form-dialog.tsx`, `fba-fee-calculator.ts`, `page.tsx`, `staff-profile.ts`, `listing-table.tsx`, `page.tsx`, `useCanEdit`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Why does `getSession()` connect `Sponsored Brands Bulk XLSX Builder` to `calendar.ts`, `PPC Top-Up Automation`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `projects.ts`, `page.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `server.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `page.tsx`, `marketplaces.ts`, `listing-score.ts`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `page.tsx`, `staff-profile.ts`, `fba-fee-tracker-constants.ts`, `canManageProfiles`, `page.tsx`, `page.tsx`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `skeleton.tsx` to `calendar.ts`, `PPC Top-Up Automation`, `marketplaces.ts`, `listing-score.ts`, `PPC Schedule AI Import`, `nav.tsx`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `page-header.tsx`, `page.tsx`, `fba-fee-tracker.ts`, `page.tsx`, `fba-fee-calculator.ts`, `staff-profile.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `canManageProfiles`, `page.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _379 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06298076923076923 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05098732684939582 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.13763440860215054 - nodes in this community are weakly interconnected._