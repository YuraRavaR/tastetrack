# Changelog

## [0.20.1](https://github.com/YuraRavaR/tastetrack/compare/v0.20.0...v0.20.1) (2026-12-21)


### Bug Fixes

* **deps:** bump hono from 4.13.23 to 5.0.3 ([#327](https://github.com/YuraRavaR/tastetrack/issues/327)) ([b93f78e](https://github.com/YuraRavaR/tastetrack/commit/b93f78eaef53ad555972b50ddf06f2f004c77624))
* **deps:** bump the production-dependencies group with 4 updates ([#325](https://github.com/YuraRavaR/tastetrack/issues/325)) ([908ef92](https://github.com/YuraRavaR/tastetrack/commit/908ef9224b6085a04b82a2bd6ee9202e7440c4a4))

## [0.20.0](https://github.com/YuraRavaR/tastetrack/compare/v0.19.0...v0.20.0) (2026-12-12)


### Features

* **artists:** artists in the API, kept in Collections ([#315](https://github.com/YuraRavaR/tastetrack/issues/315)) ([1d579c2](https://github.com/YuraRavaR/tastetrack/commit/1d579c276d14dd94abc96517141fd9274935d0cb))
* **artists:** artists in the UI, kept in Collections ([#317](https://github.com/YuraRavaR/tastetrack/issues/317)) ([9d4ae19](https://github.com/YuraRavaR/tastetrack/commit/9d4ae19fef84dd58db15d785e6f1e1e2e2d5806c))
* **artists:** favourite artists, liked, ranked and shared ([#318](https://github.com/YuraRavaR/tastetrack/issues/318)) ([eac296f](https://github.com/YuraRavaR/tastetrack/commit/eac296f9d1e390f5251784cebcf5fca0e6be6630))


### Bug Fixes

* **catalog:** take a song's dated release before an undated one ([#324](https://github.com/YuraRavaR/tastetrack/issues/324)) ([12714d3](https://github.com/YuraRavaR/tastetrack/commit/12714d3905b16acdde67aff7c8117d39e92588ca)), closes [#323](https://github.com/YuraRavaR/tastetrack/issues/323)
* **deps:** bump the production-dependencies group with 3 updates ([#322](https://github.com/YuraRavaR/tastetrack/issues/322)) ([8e08ba2](https://github.com/YuraRavaR/tastetrack/commit/8e08ba2a39ae4ea1cd0ed77de49bea83c47df94a))
* **deps:** bump the production-dependencies group with 4 updates ([#319](https://github.com/YuraRavaR/tastetrack/issues/319)) ([134b6f3](https://github.com/YuraRavaR/tastetrack/commit/134b6f3ead3ee9cae0df7f33dabf48915f44cc77))

## [0.19.0](https://github.com/YuraRavaR/tastetrack/compare/v0.18.0...v0.19.0) (2026-11-24)


### Features

* **songs:** search songs on MusicBrainz from the browser ([#307](https://github.com/YuraRavaR/tastetrack/issues/307)) ([a45ca54](https://github.com/YuraRavaR/tastetrack/commit/a45ca54dae1354f2800b51785a9165149b946630)), closes [#304](https://github.com/YuraRavaR/tastetrack/issues/304)


### Bug Fixes

* **catalog:** collapse song rows whose titles and credits have the same words ([#309](https://github.com/YuraRavaR/tastetrack/issues/309)) ([fef61ea](https://github.com/YuraRavaR/tastetrack/commit/fef61ea2fc92ed483d8293215279faa782703462))
* **catalog:** hide one-release bracketed takes of a song in Search ([#311](https://github.com/YuraRavaR/tastetrack/issues/311)) ([f92e32a](https://github.com/YuraRavaR/tastetrack/commit/f92e32a60fe92fd17fb632272bc9b99e4269a50a))
* **catalog:** rank a song whose title the query names without its bracketed start or end ([#310](https://github.com/YuraRavaR/tastetrack/issues/310)) ([800ca54](https://github.com/YuraRavaR/tastetrack/commit/800ca54607a8c3f0a5d73f4f1b04b9dc9884aead)), closes [#295](https://github.com/YuraRavaR/tastetrack/issues/295)
* **catalog:** take a song's plain studio Album before a soundtrack ([#312](https://github.com/YuraRavaR/tastetrack/issues/312)) ([6c25ef5](https://github.com/YuraRavaR/tastetrack/commit/6c25ef550d2667ad004fbfe69771bfe6b8b85997)), closes [#296](https://github.com/YuraRavaR/tastetrack/issues/296)

## [0.18.0](https://github.com/YuraRavaR/tastetrack/compare/v0.17.0...v0.18.0) (2026-11-23)


### Features

* **songs:** songs in the API, kept only in Lists ([#287](https://github.com/YuraRavaR/tastetrack/issues/287)) ([9cc348e](https://github.com/YuraRavaR/tastetrack/commit/9cc348ecbf388779a39b5768f9c4f95a4769b8a2))
* **songs:** songs in the UI, kept only in Collections ([#289](https://github.com/YuraRavaR/tastetrack/issues/289)) ([6a5c1c2](https://github.com/YuraRavaR/tastetrack/commit/6a5c1c22ef39fe6c92c937d09337ba13b2123331))


### Bug Fixes

* **catalog:** keep the whole MusicBrainz interval when a timer ends early ([#292](https://github.com/YuraRavaR/tastetrack/issues/292)) ([c04da6d](https://github.com/YuraRavaR/tastetrack/commit/c04da6d84f88b45a4dcd8e8ef02c3b17a57ed1c0)), closes [#286](https://github.com/YuraRavaR/tastetrack/issues/286)
* **deps:** bump the production-dependencies group with 5 updates ([#290](https://github.com/YuraRavaR/tastetrack/issues/290)) ([8779f3c](https://github.com/YuraRavaR/tastetrack/commit/8779f3cf8810c667c9ba086970b4bbb7a8f9bf7a))

## [0.17.0](https://github.com/YuraRavaR/tastetrack/compare/v0.16.0...v0.17.0) (2026-11-21)


### Features

* **albums:** albums in Search, on their page, in Saved and in Collections ([#275](https://github.com/YuraRavaR/tastetrack/issues/275)) ([d7eea7b](https://github.com/YuraRavaR/tastetrack/commit/d7eea7bd8deca41792fdbcd0224bf6b930ee542c))
* **catalog:** albums in the API, from MusicBrainz ([#273](https://github.com/YuraRavaR/tastetrack/issues/273)) ([872fd36](https://github.com/YuraRavaR/tastetrack/commit/872fd36668d6e50c757e5d611441b4fa0b25eed0)), closes [#269](https://github.com/YuraRavaR/tastetrack/issues/269)


### Bug Fixes

* **catalog:** count a query word once in album ranking, and prefer more releases ([#278](https://github.com/YuraRavaR/tastetrack/issues/278)) ([b4238fb](https://github.com/YuraRavaR/tastetrack/commit/b4238fba94636f742f407d9273eea42109b6d292))
* **catalog:** rank the album the query names above tributes to it ([#276](https://github.com/YuraRavaR/tastetrack/issues/276)) ([fce6981](https://github.com/YuraRavaR/tastetrack/commit/fce6981589468cbd57317a35bc62530de55a7064))

## [0.16.0](https://github.com/YuraRavaR/tastetrack/compare/v0.15.0...v0.16.0) (2026-11-21)


### Features

* **app:** install TasteTrack on a phone's home screen, with Back on a Media Item's page ([#260](https://github.com/YuraRavaR/tastetrack/issues/260)) ([a7e9f50](https://github.com/YuraRavaR/tastetrack/commit/a7e9f505c9d4d244e648c8d758db409a864a2a6b))
* **share:** send a Share Link through the phone's share sheet ([#262](https://github.com/YuraRavaR/tastetrack/issues/262)) ([8d24975](https://github.com/YuraRavaR/tastetrack/commit/8d249753cb8b4c3877a9c39cee3079ca781e9f9f))

## [0.15.0](https://github.com/YuraRavaR/tastetrack/compare/v0.14.0...v0.15.0) (2026-11-20)


### Features

* **catalog:** games in the API, from IGDB ([#255](https://github.com/YuraRavaR/tastetrack/issues/255)) ([de3086d](https://github.com/YuraRavaR/tastetrack/commit/de3086d69dce853b8465857f8a1de2c4a1d1aa5d))
* **games:** games in Search, on their page, in Saved and in Collections ([#257](https://github.com/YuraRavaR/tastetrack/issues/257)) ([6c5c75b](https://github.com/YuraRavaR/tastetrack/commit/6c5c75bfa1542588663983c120883e5d651a4dab))

## [0.14.0](https://github.com/YuraRavaR/tastetrack/compare/v0.13.0...v0.14.0) (2026-11-16)


### Features

* **in-progress:** a book's In Progress remembers the page and the page count ([#238](https://github.com/YuraRavaR/tastetrack/issues/238)) ([41be6b4](https://github.com/YuraRavaR/tastetrack/commit/41be6b42817dbd3c3482f50a87f6c32a16a7201d))
* **thoughts:** keep a Backlog Note as a Thought when a Log Entry or a Start takes it off ([#246](https://github.com/YuraRavaR/tastetrack/issues/246)) ([fb1207c](https://github.com/YuraRavaR/tastetrack/commit/fb1207c8963d1148be2393747bdcb1440f1a7da1))
* **thoughts:** write, edit and delete Thoughts, and see them in History ([#245](https://github.com/YuraRavaR/tastetrack/issues/245)) ([56da2bc](https://github.com/YuraRavaR/tastetrack/commit/56da2bc331b77a131600fc48dad05f90a8e3f6a0))

## [0.13.0](https://github.com/YuraRavaR/tastetrack/compare/v0.12.0...v0.13.0) (2026-11-16)


### Features

* **catalog:** a book's page says what the book is about ([#234](https://github.com/YuraRavaR/tastetrack/issues/234)) ([7a33b59](https://github.com/YuraRavaR/tastetrack/commit/7a33b594ab37834066651553d774e5f77f300c7e))
* **catalog:** a film's page says what the film is about ([#230](https://github.com/YuraRavaR/tastetrack/issues/230)) ([e4df883](https://github.com/YuraRavaR/tastetrack/commit/e4df883640cdab7a153c042ea5a14c55e44e81a3))
* **catalog:** a series' page says what the series is about ([#231](https://github.com/YuraRavaR/tastetrack/issues/231)) ([43af9ae](https://github.com/YuraRavaR/tastetrack/commit/43af9ae3e1995050431575e817dd6e672fd918e4)), closes [#216](https://github.com/YuraRavaR/tastetrack/issues/216)
* **catalog:** refresh running series someone has In Progress every day ([#223](https://github.com/YuraRavaR/tastetrack/issues/223)) ([4428135](https://github.com/YuraRavaR/tastetrack/commit/4428135ab6c6fcaa364d3260f2f14623b737e0ce)), closes [#215](https://github.com/YuraRavaR/tastetrack/issues/215)
* **catalog:** series in Search, on their page, in Saved and in Collections ([#221](https://github.com/YuraRavaR/tastetrack/issues/221)) ([13073b7](https://github.com/YuraRavaR/tastetrack/commit/13073b72050057b4b178512f8675b68150fcab32))
* **catalog:** series in the API, from TMDB tv shows ([#219](https://github.com/YuraRavaR/tastetrack/issues/219)) ([e3c36db](https://github.com/YuraRavaR/tastetrack/commit/e3c36db96eac156a2a727dcb79bfe1cb03b542ef))
* **in-progress:** a series already rated offers Watch more, from its latest season by default ([#225](https://github.com/YuraRavaR/tastetrack/issues/225)) ([e32a457](https://github.com/YuraRavaR/tastetrack/commit/e32a457c2a1110d6f5e321731f76416a37a686b6))
* **in-progress:** a series can be watched, with its Progress in the API ([#222](https://github.com/YuraRavaR/tastetrack/issues/222)) ([7661a56](https://github.com/YuraRavaR/tastetrack/commit/7661a5691282ba7ed53ae42258224fc833834ff6))
* **in-progress:** watch a series one episode at a time, with the check, the bar and Caught up ([#224](https://github.com/YuraRavaR/tastetrack/issues/224)) ([0277eb8](https://github.com/YuraRavaR/tastetrack/commit/0277eb8d5e1e87c67fbc17c1cb5c8163bc198876))


### Bug Fixes

* **deps:** bump the production-dependencies group with 3 updates ([#232](https://github.com/YuraRavaR/tastetrack/issues/232)) ([b920667](https://github.com/YuraRavaR/tastetrack/commit/b920667c27d06f2b964f241935e86f73329b4dce))

## [0.12.0](https://github.com/YuraRavaR/tastetrack/compare/v0.11.0...v0.12.0) (2026-11-11)


### Features

* **ops:** back up the production D1 every week on a schedule ([#200](https://github.com/YuraRavaR/tastetrack/issues/200)) ([d55d39e](https://github.com/YuraRavaR/tastetrack/commit/d55d39ed5abf3a5d5ea048a30107b21f9c1cf4d0))

## [0.11.0](https://github.com/YuraRavaR/tastetrack/compare/v0.10.0...v0.11.0) (2026-11-11)


### Features

* **ops:** back up each D1, encrypted, before every deploy migrates it ([#197](https://github.com/YuraRavaR/tastetrack/issues/197)) ([ac6ff43](https://github.com/YuraRavaR/tastetrack/commit/ac6ff431943a2a6e6a7438fa736081b1a1509100))

## [0.10.0](https://github.com/YuraRavaR/tastetrack/compare/v0.9.0...v0.10.0) (2026-11-11)


### Features

* **books:** add a book by hand, with its authors ([#190](https://github.com/YuraRavaR/tastetrack/issues/190)) ([72fa9dc](https://github.com/YuraRavaR/tastetrack/commit/72fa9dc7b399d5973755c118fc2a5618520f61c2))
* **books:** find a book in Search and open its page ([#186](https://github.com/YuraRavaR/tastetrack/issues/186)) ([dfd378b](https://github.com/YuraRavaR/tastetrack/commit/dfd378bbe40c56e42e4e6c7a9364daaaae64a613))
* **books:** gather books in Collections and share them by Share Link ([#191](https://github.com/YuraRavaR/tastetrack/issues/191)) ([06e2706](https://github.com/YuraRavaR/tastetrack/commit/06e27069e11694f7b0b1c4c2ac8bd5a733213f7f))
* **books:** log a Reading of a book, and Reread it ([#189](https://github.com/YuraRavaR/tastetrack/issues/189)) ([7c54439](https://github.com/YuraRavaR/tastetrack/commit/7c5443973efe801a5c2d836eaaa97b51ccb5ec7a))
* **books:** mark a book as Reading, and finish or stop it ([#192](https://github.com/YuraRavaR/tastetrack/issues/192)) ([63d86ce](https://github.com/YuraRavaR/tastetrack/commit/63d86ce02a209889fdf9a80c61f0c47bc014abc7))
* **books:** put a book on the Reading list and see it in Saved ([#188](https://github.com/YuraRavaR/tastetrack/issues/188)) ([9d86b5c](https://github.com/YuraRavaR/tastetrack/commit/9d86b5cfd15a1ded3435eafc3b72d340daa962bd))


### Bug Fixes

* **lists:** make a User's missing Backlog when it is first needed ([#193](https://github.com/YuraRavaR/tastetrack/issues/193)) ([4355b6f](https://github.com/YuraRavaR/tastetrack/commit/4355b6f82432d628f6705658293b1d035cb62b7e))

## [0.9.0](https://github.com/YuraRavaR/tastetrack/compare/v0.8.0...v0.9.0) (2026-11-09)


### Features

* **client:** a Search result opens its film's page from its poster and the row around its title ([#169](https://github.com/YuraRavaR/tastetrack/issues/169)) ([c9cd5ec](https://github.com/YuraRavaR/tastetrack/commit/c9cd5ec96e94c2ea96fed88a48864f9bcaa6264b))
* **client:** open a film's page with its whole backdrop, the poster over it ([#160](https://github.com/YuraRavaR/tastetrack/issues/160)) ([21568fc](https://github.com/YuraRavaR/tastetrack/commit/21568fcefb01aaf6430de78c4860258d9d720a09))
* **client:** show a film's poster, blurred, where it has no backdrop ([#162](https://github.com/YuraRavaR/tastetrack/issues/162)) ([7abe404](https://github.com/YuraRavaR/tastetrack/commit/7abe40452b8603c394991804c7057fd886c044fc)), closes [#159](https://github.com/YuraRavaR/tastetrack/issues/159)


### Bug Fixes

* **client:** open every Search result's film page, adding it to the catalog first ([#166](https://github.com/YuraRavaR/tastetrack/issues/166)) ([b137f40](https://github.com/YuraRavaR/tastetrack/commit/b137f408e150581a47b85fb040fc093e1c5439ee))

## [0.8.0](https://github.com/YuraRavaR/tastetrack/compare/v0.7.0...v0.8.0) (2026-11-09)


### Features

* **catalog:** give poster grids and the banner a large poster image ([#145](https://github.com/YuraRavaR/tastetrack/issues/145)) ([d87fb67](https://github.com/YuraRavaR/tastetrack/commit/d87fb679af601d8cb56b39d1c58958fbdbbfd68f))
* **client:** add a favicon and home-screen icon from the cover fan mark ([#152](https://github.com/YuraRavaR/tastetrack/issues/152)) ([a96c7c6](https://github.com/YuraRavaR/tastetrack/commit/a96c7c6b1861ab09adcc029b3e261b45341af4d0))
* **client:** name each page in the browser tab ([#153](https://github.com/YuraRavaR/tastetrack/issues/153)) ([91970d7](https://github.com/YuraRavaR/tastetrack/commit/91970d7f9c86084bca8193076e453b6dfa901cc1)), closes [#148](https://github.com/YuraRavaR/tastetrack/issues/148)
* **client:** show a link preview card for the app and for Share Links ([#156](https://github.com/YuraRavaR/tastetrack/issues/156)) ([693eb31](https://github.com/YuraRavaR/tastetrack/commit/693eb31380cae5f25836f8b460f728652356443a)), closes [#150](https://github.com/YuraRavaR/tastetrack/issues/150)
* **header:** show the cover fan mark and a stacked Sora wordmark ([#151](https://github.com/YuraRavaR/tastetrack/issues/151)) ([818ed9f](https://github.com/YuraRavaR/tastetrack/commit/818ed9f40d6199fa5fba931458359c4c3d9409ae))


### Bug Fixes

* **deps:** bump the production-dependencies group with 2 updates ([#154](https://github.com/YuraRavaR/tastetrack/issues/154)) ([3656702](https://github.com/YuraRavaR/tastetrack/commit/3656702dfbdc8ef3c1ac1c0d4bf2a2e0e10b1d2d))

## [0.7.0](https://github.com/YuraRavaR/tastetrack/compare/v0.6.0...v0.7.0) (2026-11-09)


### Features

* **account:** open the account menu as a sheet on a phone and restyle Settings and Invites ([#137](https://github.com/YuraRavaR/tastetrack/issues/137)) ([fb960c9](https://github.com/YuraRavaR/tastetrack/commit/fb960c9b3402f9982549fe5a455c0f79ada95140))
* **auth:** log in, register and set a new password as one plain card ([#130](https://github.com/YuraRavaR/tastetrack/issues/130)) ([61c3b27](https://github.com/YuraRavaR/tastetrack/commit/61c3b273180bb0ec41023a665216daefc6289641))
* **collections:** add films to a Collection from an Add films sheet ([#144](https://github.com/YuraRavaR/tastetrack/issues/144)) ([0fbb09c](https://github.com/YuraRavaR/tastetrack/commit/0fbb09ca7c73a39be356cbab2fe93761c78dfc3f))
* **collections:** edit, share and delete a Collection from one ⋯ menu ([#142](https://github.com/YuraRavaR/tastetrack/issues/142)) ([1fd8d47](https://github.com/YuraRavaR/tastetrack/commit/1fd8d47340f2ad8fd83fd035766427471f2bcef3))
* **collections:** reorder a Collection's films with arrows on each poster ([#143](https://github.com/YuraRavaR/tastetrack/issues/143)) ([dc4686c](https://github.com/YuraRavaR/tastetrack/commit/dc4686c224a6b909bce8eb96254f697fe2b9f53b))
* **collections:** show one Collection as a poster grid with its Notes ([#141](https://github.com/YuraRavaR/tastetrack/issues/141)) ([9075a6c](https://github.com/YuraRavaR/tastetrack/commit/9075a6cdaefded48b6164a909a3bef7a316f3a5a))
* **collections:** show the User's Collections as cards with a 2×2 collage ([#140](https://github.com/YuraRavaR/tastetrack/issues/140)) ([0c32a59](https://github.com/YuraRavaR/tastetrack/commit/0c32a598d0ab1b734c48781fcefe6f36c37546b6))
* **i18n:** call Lists "Collections" in every piece of UI copy ([#129](https://github.com/YuraRavaR/tastetrack/issues/129)) ([0cb2c8d](https://github.com/YuraRavaR/tastetrack/commit/0cb2c8db471f373a26e03a4e5d222752f6fdf78c))
* **nav:** split the app into Saved, Collections and Search ([#133](https://github.com/YuraRavaR/tastetrack/issues/133)) ([3f5869c](https://github.com/YuraRavaR/tastetrack/commit/3f5869ce2d50a257ee1d7684eeeedf3b6aa14ef0))
* **saved:** open Saved on a tile per Media Type ([#138](https://github.com/YuraRavaR/tastetrack/issues/138)) ([10969aa](https://github.com/YuraRavaR/tastetrack/commit/10969aae24345eee0866dd7b44bd5fbb8073752c))
* **saved:** show a Media Type's Watchlist and Watched as poster grids ([#131](https://github.com/YuraRavaR/tastetrack/issues/131)) ([279dd43](https://github.com/YuraRavaR/tastetrack/commit/279dd43dae2656c00ca0d049c2f6c2c15caab568))
* **saved:** sort and filter a tab's posters with chips ([#136](https://github.com/YuraRavaR/tastetrack/issues/136)) ([1c2c428](https://github.com/YuraRavaR/tastetrack/commit/1c2c4288c59bdf3728833beff1ce31e30eb965c9))
* **search:** show the User's Saved films first, then TMDB ([#139](https://github.com/YuraRavaR/tastetrack/issues/139)) ([5c0b48a](https://github.com/YuraRavaR/tastetrack/commit/5c0b48a4c670987a7f71b38f4963bd23f0e797e0))
* **share:** show a shared Collection as a poster grid with its Notes ([#134](https://github.com/YuraRavaR/tastetrack/issues/134)) ([2326bc1](https://github.com/YuraRavaR/tastetrack/commit/2326bc1b48bdebfa27448d61e9ab083ae8c2e398))


### Bug Fixes

* **deps:** bump the production-dependencies group across 1 directory with 3 updates ([#106](https://github.com/YuraRavaR/tastetrack/issues/106)) ([78a2852](https://github.com/YuraRavaR/tastetrack/commit/78a2852733d33bf838a162836a9044ebc24a5e53))
* require a secret for test hooks on staging ([#104](https://github.com/YuraRavaR/tastetrack/issues/104)) ([6d7d6bb](https://github.com/YuraRavaR/tastetrack/commit/6d7d6bb6979d4edec99387c171c8795c7cc6f12d)), closes [#102](https://github.com/YuraRavaR/tastetrack/issues/102)
* **share:** open films from a shared Collection when logged in ([#135](https://github.com/YuraRavaR/tastetrack/issues/135)) ([3d843ff](https://github.com/YuraRavaR/tastetrack/commit/3d843ffc4c24992d889c1d4d49d664aed162873f))

## [0.6.0](https://github.com/YuraRavaR/tastetrack/compare/v0.5.0...v0.6.0) (2026-10-31)


### Features

* lead the film's page with stat tiles and newest-first Viewings ([#91](https://github.com/YuraRavaR/tastetrack/issues/91)) ([4e09828](https://github.com/YuraRavaR/tastetrack/commit/4e098281b8089b3c4c855f9cc122fdc1f6b0d23e))
* link search results to the film's page and keep the query in the URL ([#90](https://github.com/YuraRavaR/tastetrack/issues/90)) ([f0d8e0b](https://github.com/YuraRavaR/tastetrack/commit/f0d8e0b3d9924621983b3a21fbab4d8a111cf908))
* log and plan a film from its page ([#94](https://github.com/YuraRavaR/tastetrack/issues/94)) ([d101772](https://github.com/YuraRavaR/tastetrack/commit/d10177260c11d9cc2455f6848c67e7b7928fc4ea)), closes [#74](https://github.com/YuraRavaR/tastetrack/issues/74)
* open the film's page with its TMDB backdrop ([#92](https://github.com/YuraRavaR/tastetrack/issues/92)) ([12ca465](https://github.com/YuraRavaR/tastetrack/commit/12ca46520b6effd07f2a38820d87d70fa797d509)), closes [#72](https://github.com/YuraRavaR/tastetrack/issues/72)
* rebuild the Watched dialog with date chips, Today by default ([#93](https://github.com/YuraRavaR/tastetrack/issues/93)) ([15f7799](https://github.com/YuraRavaR/tastetrack/commit/15f77999ef51c646cf58aa1dbd9be1f3511f70dd))
* show a playful placeholder for a film without a poster ([#89](https://github.com/YuraRavaR/tastetrack/issues/89)) ([0c12867](https://github.com/YuraRavaR/tastetrack/commit/0c12867d4ee2ddd933de54b98b32391da1677349))
* show a search result's Rating and Lists, with Mark watched and Watched again ([#95](https://github.com/YuraRavaR/tastetrack/issues/95)) ([2cb121f](https://github.com/YuraRavaR/tastetrack/commit/2cb121fdef557eae1d7e8d3f01d51d8cb1cd7a98)), closes [#82](https://github.com/YuraRavaR/tastetrack/issues/82)
* take a film off the Watchlist from search, with Watched as the main action ([#80](https://github.com/YuraRavaR/tastetrack/issues/80)) ([80012e9](https://github.com/YuraRavaR/tastetrack/commit/80012e9309bad0eb6507fc1c80f3d40db18d9a85))


### Reverts

* remove the Claude Code cloud session setup ([#88](https://github.com/YuraRavaR/tastetrack/issues/88)) ([7dc4319](https://github.com/YuraRavaR/tastetrack/commit/7dc43194e9cf2e5ce6e9d4a0034837906ff0b5e8))

## [0.5.0](https://github.com/YuraRavaR/tastetrack/compare/v0.4.0...v0.5.0) (2026-10-30)


### Features

* add a film to Lists from home search and from its page ([#60](https://github.com/YuraRavaR/tastetrack/issues/60)) ([70cc984](https://github.com/YuraRavaR/tastetrack/commit/70cc984b65bc7610271903a711bf3e3b09ac629a))
* lead home with the search and the latest Log Entries ([#67](https://github.com/YuraRavaR/tastetrack/issues/67)) ([8ef785b](https://github.com/YuraRavaR/tastetrack/commit/8ef785b3255a815ec442b9fd8ee8ddca7fc82d73))
* navigate by section with a bottom tab bar and an account menu ([#79](https://github.com/YuraRavaR/tastetrack/issues/79)) ([74bbfda](https://github.com/YuraRavaR/tastetrack/commit/74bbfda298602a31065730ab2d0f6e9da974432e)), closes [#58](https://github.com/YuraRavaR/tastetrack/issues/58)
* repaint the app in Gold · Paper, with red only for destructive actions ([#78](https://github.com/YuraRavaR/tastetrack/issues/78)) ([1ddf1f1](https://github.com/YuraRavaR/tastetrack/commit/1ddf1f1c7e41b2d3a5c73b2a5b65f40c7c9920c1)), closes [#63](https://github.com/YuraRavaR/tastetrack/issues/63)
* show the top of the Watchlist beside the Log on home ([#77](https://github.com/YuraRavaR/tastetrack/issues/77)) ([f43a64d](https://github.com/YuraRavaR/tastetrack/commit/f43a64d619d014abd4f216132afa17b565b7eebd))

## [0.4.0](https://github.com/YuraRavaR/tastetrack/compare/v0.3.0...v0.4.0) (2026-10-26)


### Features

* show a film's runtime and genres on its page and in the Watchlist and Lists ([#51](https://github.com/YuraRavaR/tastetrack/issues/51)) ([2c0735d](https://github.com/YuraRavaR/tastetrack/commit/2c0735dad66cf2824367423f613a3cd7c804f604)), closes [#50](https://github.com/YuraRavaR/tastetrack/issues/50)
* write dates month first, "Oct 26, 2026" ([#54](https://github.com/YuraRavaR/tastetrack/issues/54)) ([897c611](https://github.com/YuraRavaR/tastetrack/commit/897c61191f9eb3bceda38cfbebf43e90739f0b6d)), closes [#53](https://github.com/YuraRavaR/tastetrack/issues/53)

## [0.3.0](https://github.com/YuraRavaR/tastetrack/compare/v0.2.0...v0.3.0) (2026-10-26)


### Features

* add films TMDB doesn't have as Manual Media Items, seen only by their User ([#36](https://github.com/YuraRavaR/tastetrack/issues/36)) ([7113921](https://github.com/YuraRavaR/tastetrack/commit/7113921da1e2f6dd3ffe008380879b9831907a37))
* build named Lists of films, ordered and noted, without touching the Log ([#35](https://github.com/YuraRavaR/tastetrack/issues/35)) ([a2c80a7](https://github.com/YuraRavaR/tastetrack/commit/a2c80a7446e690ee23d283e8430af95ff31bf537))
* keep the TMDB cache fresh from a cron, and fill a cold cache progressively ([#41](https://github.com/YuraRavaR/tastetrack/issues/41)) ([dc73b1f](https://github.com/YuraRavaR/tastetrack/commit/dc73b1fce7d80bb979289508b29aeb3dfb5bbcbb))
* let a User delete their account and everything in it, confirmed with their password ([#45](https://github.com/YuraRavaR/tastetrack/issues/45)) ([97ebbfd](https://github.com/YuraRavaR/tastetrack/commit/97ebbfde7e1ac6a325179b8c1864f64fbe09e085))
* let a User set their Display Name and change their password in Settings ([#42](https://github.com/YuraRavaR/tastetrack/issues/42)) ([5d59fac](https://github.com/YuraRavaR/tastetrack/commit/5d59facfccb1c63b69cf045effa1c2f2ec566ccd))
* let the Operator reset a forgotten password to a Temporary Password ([#43](https://github.com/YuraRavaR/tastetrack/issues/43)) ([24b8e0d](https://github.com/YuraRavaR/tastetrack/commit/24b8e0d1cb7b0de4e66995be7fb6090ed7434d2b))
* lock a Username for 15 minutes after 5 failed logins from one IP ([#44](https://github.com/YuraRavaR/tastetrack/issues/44)) ([5e8f16b](https://github.com/YuraRavaR/tastetrack/commit/5e8f16bc27cec083303a9108fd8bd2279d1c2b07)), closes [#9](https://github.com/YuraRavaR/tastetrack/issues/9)
* plan films on a Watchlist, reorder and note them, and logging takes them off with an undo ([#33](https://github.com/YuraRavaR/tastetrack/issues/33)) ([bbf032c](https://github.com/YuraRavaR/tastetrack/commit/bbf032cbebda970fce490a77048d5a18cce00264))
* share any List, the Watchlist included, through an unguessable Share Link ([#37](https://github.com/YuraRavaR/tastetrack/issues/37)) ([02f6179](https://github.com/YuraRavaR/tastetrack/commit/02f6179fdce551bb7244595f510803effc6e0831)), closes [#18](https://github.com/YuraRavaR/tastetrack/issues/18)


### Bug Fixes

* **catalog:** never show a TMDB cache entry past its 90-day hard expiry ([#46](https://github.com/YuraRavaR/tastetrack/issues/46)) ([0c81fd1](https://github.com/YuraRavaR/tastetrack/commit/0c81fd1bb86002c74e976dfdcb47fb27f574d40e))
* **catalog:** stop entries TMDB never answers for from taking every cron batch ([#49](https://github.com/YuraRavaR/tastetrack/issues/49)) ([20e1f3c](https://github.com/YuraRavaR/tastetrack/commit/20e1f3c1c75dfd6b1e637893f627bb41ad045ddc)), closes [#40](https://github.com/YuraRavaR/tastetrack/issues/40)
* **deps:** bump the production-dependencies group with 3 updates ([#47](https://github.com/YuraRavaR/tastetrack/issues/47)) ([4255766](https://github.com/YuraRavaR/tastetrack/commit/42557667025f921bdbf0c42e411e256062ca8eb4))

## [0.2.0](https://github.com/YuraRavaR/tastetrack/compare/v0.1.0...v0.2.0) (2026-10-19)


### Features

* film search as you type, in English or Ukrainian ([#30](https://github.com/YuraRavaR/tastetrack/issues/30)) ([1ecbd0a](https://github.com/YuraRavaR/tastetrack/commit/1ecbd0aceb815851021b17534f6d54eb7567fee6))
* invite codes and registration, on an English interface ([#29](https://github.com/YuraRavaR/tastetrack/issues/29)) ([e2c8332](https://github.com/YuraRavaR/tastetrack/commit/e2c8332d252817a1247a8e585e39585b5314e002))
* log a film from search with a Rating, and see it in the Log ([#31](https://github.com/YuraRavaR/tastetrack/issues/31)) ([55ad814](https://github.com/YuraRavaR/tastetrack/commit/55ad8141d22bd9ce79388558272fa394c87c6fdc)), closes [#13](https://github.com/YuraRavaR/tastetrack/issues/13)
* operator bootstrap, login and logout, on a shadcn/ui foundation ([#27](https://github.com/YuraRavaR/tastetrack/issues/27)) ([eb097c5](https://github.com/YuraRavaR/tastetrack/commit/eb097c5b8eec619f9c61976db8730e734fc00bc1))
* see a film's Item History and Current Rating, and edit or delete Log Entries ([#32](https://github.com/YuraRavaR/tastetrack/issues/32)) ([1db845e](https://github.com/YuraRavaR/tastetrack/commit/1db845e2b8f9d79daf07ffe82f939e7e4d6333e4))

## 0.1.0 (2026-10-19)


### Features

* walking skeleton with one Worker serving the API and the app ([#21](https://github.com/YuraRavaR/tastetrack/issues/21)) ([1a1489f](https://github.com/YuraRavaR/tastetrack/commit/1a1489f75bf3d98b204af9c6f05b6bd0d324d276))
