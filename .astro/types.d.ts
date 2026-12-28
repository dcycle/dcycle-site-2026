declare module 'astro:content' {
	interface Render {
		'.md': Promise<{
			Content: import('astro').MarkdownInstance<{}>['Content'];
			headings: import('astro').MarkdownHeading[];
			remarkPluginFrontmatter: Record<string, any>;
		}>;
	}
}

declare module 'astro:content' {
	type Flatten<T> = T extends { [K: string]: infer U } ? U : never;

	export type CollectionKey = keyof AnyEntryMap;
	export type CollectionEntry<C extends CollectionKey> = Flatten<AnyEntryMap[C]>;

	export type ContentCollectionKey = keyof ContentEntryMap;
	export type DataCollectionKey = keyof DataEntryMap;

	type AllValuesOf<T> = T extends any ? T[keyof T] : never;
	type ValidContentEntrySlug<C extends keyof ContentEntryMap> = AllValuesOf<
		ContentEntryMap[C]
	>['slug'];

	export function getEntryBySlug<
		C extends keyof ContentEntryMap,
		E extends ValidContentEntrySlug<C> | (string & {}),
	>(
		collection: C,
		// Note that this has to accept a regular string too, for SSR
		entrySlug: E
	): E extends ValidContentEntrySlug<C>
		? Promise<CollectionEntry<C>>
		: Promise<CollectionEntry<C> | undefined>;

	export function getDataEntryById<C extends keyof DataEntryMap, E extends keyof DataEntryMap[C]>(
		collection: C,
		entryId: E
	): Promise<CollectionEntry<C>>;

	export function getCollection<C extends keyof AnyEntryMap, E extends CollectionEntry<C>>(
		collection: C,
		filter?: (entry: CollectionEntry<C>) => entry is E
	): Promise<E[]>;
	export function getCollection<C extends keyof AnyEntryMap>(
		collection: C,
		filter?: (entry: CollectionEntry<C>) => unknown
	): Promise<CollectionEntry<C>[]>;

	export function getEntry<
		C extends keyof ContentEntryMap,
		E extends ValidContentEntrySlug<C> | (string & {}),
	>(entry: {
		collection: C;
		slug: E;
	}): E extends ValidContentEntrySlug<C>
		? Promise<CollectionEntry<C>>
		: Promise<CollectionEntry<C> | undefined>;
	export function getEntry<
		C extends keyof DataEntryMap,
		E extends keyof DataEntryMap[C] | (string & {}),
	>(entry: {
		collection: C;
		id: E;
	}): E extends keyof DataEntryMap[C]
		? Promise<DataEntryMap[C][E]>
		: Promise<CollectionEntry<C> | undefined>;
	export function getEntry<
		C extends keyof ContentEntryMap,
		E extends ValidContentEntrySlug<C> | (string & {}),
	>(
		collection: C,
		slug: E
	): E extends ValidContentEntrySlug<C>
		? Promise<CollectionEntry<C>>
		: Promise<CollectionEntry<C> | undefined>;
	export function getEntry<
		C extends keyof DataEntryMap,
		E extends keyof DataEntryMap[C] | (string & {}),
	>(
		collection: C,
		id: E
	): E extends keyof DataEntryMap[C]
		? Promise<DataEntryMap[C][E]>
		: Promise<CollectionEntry<C> | undefined>;

	/** Resolve an array of entry references from the same collection */
	export function getEntries<C extends keyof ContentEntryMap>(
		entries: {
			collection: C;
			slug: ValidContentEntrySlug<C>;
		}[]
	): Promise<CollectionEntry<C>[]>;
	export function getEntries<C extends keyof DataEntryMap>(
		entries: {
			collection: C;
			id: keyof DataEntryMap[C];
		}[]
	): Promise<CollectionEntry<C>[]>;

	export function reference<C extends keyof AnyEntryMap>(
		collection: C
	): import('astro/zod').ZodEffects<
		import('astro/zod').ZodString,
		C extends keyof ContentEntryMap
			? {
					collection: C;
					slug: ValidContentEntrySlug<C>;
				}
			: {
					collection: C;
					id: keyof DataEntryMap[C];
				}
	>;
	// Allow generic `string` to avoid excessive type errors in the config
	// if `dev` is not running to update as you edit.
	// Invalid collection names will be caught at build time.
	export function reference<C extends string>(
		collection: C
	): import('astro/zod').ZodEffects<import('astro/zod').ZodString, never>;

	type ReturnTypeOrOriginal<T> = T extends (...args: any[]) => infer R ? R : T;
	type InferEntrySchema<C extends keyof AnyEntryMap> = import('astro/zod').infer<
		ReturnTypeOrOriginal<Required<ContentConfig['collections'][C]>['schema']>
	>;

	type ContentEntryMap = {
		"blog": {
"2012-09-05-exemple-de-procdure-pour-passer-de-source-dest.md": {
	id: "2012-09-05-exemple-de-procdure-pour-passer-de-source-dest.md";
  slug: "2012-09-05-exemple-de-procdure-pour-passer-de-source-dest";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-07-24-disabling-and-deleting-modules-in-the-dcycle-workflow.md": {
	id: "2013-07-24-disabling-and-deleting-modules-in-the-dcycle-workflow.md";
  slug: "2013-07-24-disabling-and-deleting-modules-in-the-dcycle-workflow";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-09-19-a-typical-update-script.md": {
	id: "2013-09-19-a-typical-update-script.md";
  slug: "2013-09-19-a-typical-update-script";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-10-10-reverting-your-feature-in-hook_update_n.md": {
	id: "2013-10-10-reverting-your-feature-in-hook_update_n.md";
  slug: "2013-10-10-reverting-your-feature-in-hook_update_n";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-10-24-basic-test.md": {
	id: "2013-10-24-basic-test.md";
  slug: "2013-10-24-basic-test";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-10-24-enable-theme.md": {
	id: "2013-10-24-enable-theme.md";
  slug: "2013-10-24-enable-theme";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-10-26-disabling-blocks.md": {
	id: "2013-10-26-disabling-blocks.md";
  slug: "2013-10-26-disabling-blocks";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-10-29-using-drush-and-ssh-to-clone-a-remote-database.md": {
	id: "2013-10-29-using-drush-and-ssh-to-clone-a-remote-database.md";
  slug: "2013-10-29-using-drush-and-ssh-to-clone-a-remote-database";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-11-04-basic-unit-test.md": {
	id: "2013-11-04-basic-unit-test.md";
  slug: "2013-11-04-basic-unit-test";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-11-11-dont-perform-logic-in-your-hook_form_submit-use-an-api.md": {
	id: "2013-11-11-dont-perform-logic-in-your-hook_form_submit-use-an-api.md";
  slug: "2013-11-11-dont-perform-logic-in-your-hook_form_submit-use-an-api";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-11-13-an-approach-to-deploying-translations-for-a-multilingual-site.md": {
	id: "2013-11-13-an-approach-to-deploying-translations-for-a-multilingual-site.md";
  slug: "2013-11-13-an-approach-to-deploying-translations-for-a-multilingual-site";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-11-13-case-study-installing-mock-objects-for-testing-drupal-nuxeo-synchronisation.md": {
	id: "2013-11-13-case-study-installing-mock-objects-for-testing-drupal-nuxeo-synchronisation.md";
  slug: "2013-11-13-case-study-installing-mock-objects-for-testing-drupal-nuxeo-synchronisation";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-11-15-git-diff-of-last-two-commits.md": {
	id: "2013-11-15-git-diff-of-last-two-commits.md";
  slug: "2013-11-15-git-diff-of-last-two-commits";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-11-15-use-admin-menu-instead-of-the-toolbar.md": {
	id: "2013-11-15-use-admin-menu-instead-of-the-toolbar.md";
  slug: "2013-11-15-use-admin-menu-instead-of-the-toolbar";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-11-19-run-all-update-hooks-in-the-install-hook.md": {
	id: "2013-11-19-run-all-update-hooks-in-the-install-hook.md";
  slug: "2013-11-19-run-all-update-hooks-in-the-install-hook";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-11-22-what-is-a-site-deployment-module.md": {
	id: "2013-11-22-what-is-a-site-deployment-module.md";
  slug: "2013-11-22-what-is-a-site-deployment-module";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-12-10-test-class-method-to-create-user-for-a-given-role.md": {
	id: "2013-12-10-test-class-method-to-create-user-for-a-given-role.md";
  slug: "2013-12-10-test-class-method-to-create-user-for-a-given-role";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-12-13-continuous-deployment-drupal-style.md": {
	id: "2013-12-13-continuous-deployment-drupal-style.md";
  slug: "2013-12-13-continuous-deployment-drupal-style";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2013-12-17-flushing-your-image-style.md": {
	id: "2013-12-17-flushing-your-image-style.md";
  slug: "2013-12-17-flushing-your-image-style";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-01-07-do-not-clone-the-database.md": {
	id: "2014-01-07-do-not-clone-the-database.md";
  slug: "2014-01-07-do-not-clone-the-database";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-01-17-printing-a-structured-variable-during-a-simpletest.md": {
	id: "2014-01-17-printing-a-structured-variable-during-a-simpletest.md";
  slug: "2014-01-17-printing-a-structured-variable-during-a-simpletest";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-01-20-do-not-use-incremental-ids-in-your-code.md": {
	id: "2014-01-20-do-not-use-incremental-ids-in-your-code.md";
  slug: "2014-01-20-do-not-use-incremental-ids-in-your-code";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-02-11-connecting-jenkins-and-git.md": {
	id: "2014-02-11-connecting-jenkins-and-git.md";
  slug: "2014-02-11-connecting-jenkins-and-git";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-02-26-eight-tips-to-remember-on-your-path-to-automated-testing.md": {
	id: "2014-02-26-eight-tips-to-remember-on-your-path-to-automated-testing.md";
  slug: "2014-02-26-eight-tips-to-remember-on-your-path-to-automated-testing";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-03-22-development-module.md": {
	id: "2014-03-22-development-module.md";
  slug: "2014-03-22-development-module";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-04-07-removing-a-field-in-code.md": {
	id: "2014-04-07-removing-a-field-in-code.md";
  slug: "2014-04-07-removing-a-field-in-code";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-04-22-erasing-old-builds-on-jenkins-to-free-up-space.md": {
	id: "2014-04-22-erasing-old-builds-on-jenkins-to-free-up-space.md";
  slug: "2014-04-22-erasing-old-builds-on-jenkins-to-free-up-space";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-04-22-simpletest-turbo-how-i-almost-quadrupled-the-speed-of-my-tests.md": {
	id: "2014-04-22-simpletest-turbo-how-i-almost-quadrupled-the-speed-of-my-tests.md";
  slug: "2014-04-22-simpletest-turbo-how-i-almost-quadrupled-the-speed-of-my-tests";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-04-29-deploy-imce-profile-role-setup.md": {
	id: "2014-04-29-deploy-imce-profile-role-setup.md";
  slug: "2014-04-29-deploy-imce-profile-role-setup";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-05-02-deploying-language-negociation-settings.md": {
	id: "2014-05-02-deploying-language-negociation-settings.md";
  slug: "2014-05-02-deploying-language-negociation-settings";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-05-19-failing-fast.md": {
	id: "2014-05-19-failing-fast.md";
  slug: "2014-05-19-failing-fast";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-05-20-avoid-reverting-features-just-enabled.md": {
	id: "2014-05-20-avoid-reverting-features-just-enabled.md";
  slug: "2014-05-20-avoid-reverting-features-just-enabled";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-05-23-test-your-sad-path-first.md": {
	id: "2014-05-23-test-your-sad-path-first.md";
  slug: "2014-05-23-test-your-sad-path-first";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-06-04-get-the-latest-nid-in-the-system.md": {
	id: "2014-06-04-get-the-latest-nid-in-the-system.md";
  slug: "2014-06-04-get-the-latest-nid-in-the-system";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-07-30-basic-install-file-for-a-deployment-module.md": {
	id: "2014-07-30-basic-install-file-for-a-deployment-module.md";
  slug: "2014-07-30-basic-install-file-for-a-deployment-module";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-07-30-new-drupal-7-project-checklist.md": {
	id: "2014-07-30-new-drupal-7-project-checklist.md";
  slug: "2014-07-30-new-drupal-7-project-checklist";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-08-18-settings-php-setup-when-using-multiple-domains.md": {
	id: "2014-08-18-settings-php-setup-when-using-multiple-domains.md";
  slug: "2014-08-18-settings-php-setup-when-using-multiple-domains";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-09-10-a-drupal-8-site-deployment-module.md": {
	id: "2014-09-10-a-drupal-8-site-deployment-module.md";
  slug: "2014-09-10-a-drupal-8-site-deployment-module";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-09-10-an-approach-to-code-driven-development-in-drupal-8.md": {
	id: "2014-09-10-an-approach-to-code-driven-development-in-drupal-8.md";
  slug: "2014-09-10-an-approach-to-code-driven-development-in-drupal-8";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-09-12-updating-dependencies-with-a-function.md": {
	id: "2014-09-12-updating-dependencies-with-a-function.md";
  slug: "2014-09-12-updating-dependencies-with-a-function";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-09-16-in-tests-finding-patterns-in-mail-messages.md": {
	id: "2014-09-16-in-tests-finding-patterns-in-mail-messages.md";
  slug: "2014-09-16-in-tests-finding-patterns-in-mail-messages";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-09-17-adding-a-human-readable-timestamp-to-automatically-generated-files.md": {
	id: "2014-09-17-adding-a-human-readable-timestamp-to-automatically-generated-files.md";
  slug: "2014-09-17-adding-a-human-readable-timestamp-to-automatically-generated-files";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-09-19-using-masquerade-on-user-profiles.md": {
	id: "2014-09-19-using-masquerade-on-user-profiles.md";
  slug: "2014-09-19-using-masquerade-on-user-profiles";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-10-14-removing-a-field-from-a-feature.md": {
	id: "2014-10-14-removing-a-field-from-a-feature.md";
  slug: "2014-10-14-removing-a-field-from-a-feature";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-10-15-embedding-a-view-and-intercepting-its-output-in-your-code.md": {
	id: "2014-10-15-embedding-a-view-and-intercepting-its-output-in-your-code.md";
  slug: "2014-10-15-embedding-a-view-and-intercepting-its-output-in-your-code";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-10-15-removing-a-role-from-a-feature.md": {
	id: "2014-10-15-removing-a-role-from-a-feature.md";
  slug: "2014-10-15-removing-a-role-from-a-feature";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-11-03-uploading-of-files-within-a-test.md": {
	id: "2014-11-03-uploading-of-files-within-a-test.md";
  slug: "2014-11-03-uploading-of-files-within-a-test";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-12-02-installing-an-evaluation-version-of-phabricator.md": {
	id: "2014-12-02-installing-an-evaluation-version-of-phabricator.md";
  slug: "2014-12-02-installing-an-evaluation-version-of-phabricator";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-12-02-setting-up-gerrit-on-centos-for-evaluation.md": {
	id: "2014-12-02-setting-up-gerrit-on-centos-for-evaluation.md";
  slug: "2014-12-02-setting-up-gerrit-on-centos-for-evaluation";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-12-02-setting-up-phabricator-to-review-code.md": {
	id: "2014-12-02-setting-up-phabricator-to-review-code.md";
  slug: "2014-12-02-setting-up-phabricator-to-review-code";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-12-02-setting-up-phabricator-to-track-a-git-repo.md": {
	id: "2014-12-02-setting-up-phabricator-to-track-a-git-repo.md";
  slug: "2014-12-02-setting-up-phabricator-to-track-a-git-repo";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-12-03-what-is-content-what-is-configuration.md": {
	id: "2014-12-03-what-is-content-what-is-configuration.md";
  slug: "2014-12-03-what-is-content-what-is-configuration";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-12-04-setting-up-gerrit-with-a-git-repo.md": {
	id: "2014-12-04-setting-up-gerrit-with-a-git-repo.md";
  slug: "2014-12-04-setting-up-gerrit-with-a-git-repo";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-12-04-using-gerrit-to-review-a-change-to-your-code.md": {
	id: "2014-12-04-using-gerrit-to-review-a-change-to-your-code.md";
  slug: "2014-12-04-using-gerrit-to-review-a-change-to-your-code";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2014-12-05-timing-the-execution-of-a-command-line-script.md": {
	id: "2014-12-05-timing-the-execution-of-a-command-line-script.md";
  slug: "2014-12-05-timing-the-execution-of-a-command-line-script";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-01-20-multiple-git-remotes-the-depth-parameter-and-repo-size.md": {
	id: "2015-01-20-multiple-git-remotes-the-depth-parameter-and-repo-size.md";
  slug: "2015-01-20-multiple-git-remotes-the-depth-parameter-and-repo-size";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-02-06-two-tips-for-debugging-simpletest-tests.md": {
	id: "2015-02-06-two-tips-for-debugging-simpletest-tests.md";
  slug: "2015-02-06-two-tips-for-debugging-simpletest-tests";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-02-09-drupal-and-docker-creating-a-new-docker-image-based-on-an-existing-image.md": {
	id: "2015-02-09-drupal-and-docker-creating-a-new-docker-image-based-on-an-existing-image.md";
  slug: "2015-02-09-drupal-and-docker-creating-a-new-docker-image-based-on-an-existing-image";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-02-17-rebasing-in-git-squashing-commits.md": {
	id: "2015-02-17-rebasing-in-git-squashing-commits.md";
  slug: "2015-02-17-rebasing-in-git-squashing-commits";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-02-18-a-quick-intro-to-docker-for-a-drupal-project.md": {
	id: "2015-02-18-a-quick-intro-to-docker-for-a-drupal-project.md";
  slug: "2015-02-18-a-quick-intro-to-docker-for-a-drupal-project";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-02-23-continuous-integration-with-circle-ci-and-docker-for-your-drupal-project.md": {
	id: "2015-02-23-continuous-integration-with-circle-ci-and-docker-for-your-drupal-project.md";
  slug: "2015-02-23-continuous-integration-with-circle-ci-and-docker-for-your-drupal-project";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-03-10-arc-diff-and-err_closed-this-revision-has-already-been-closed.md": {
	id: "2015-03-10-arc-diff-and-err_closed-this-revision-has-already-been-closed.md";
  slug: "2015-03-10-arc-diff-and-err_closed-this-revision-has-already-been-closed";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-06-10-add-unit-testing-to-legacy-code.md": {
	id: "2015-06-10-add-unit-testing-to-legacy-code.md";
  slug: "2015-06-10-add-unit-testing-to-legacy-code";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-07-06-catching-watchdog-errors-in-your-simpletests.md": {
	id: "2015-07-06-catching-watchdog-errors-in-your-simpletests.md";
  slug: "2015-07-06-catching-watchdog-errors-in-your-simpletests";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-07-06-using-gits-graph-option-to-view-branch-history-in-the-command-line.md": {
	id: "2015-07-06-using-gits-graph-option-to-view-branch-history-in-the-command-line.md";
  slug: "2015-07-06-using-gits-graph-option-to-view-branch-history-in-the-command-line";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-07-07-what-does-it-take-to-succeed-with-tdd-and-why-should-you-make-the-effort.md": {
	id: "2015-07-07-what-does-it-take-to-succeed-with-tdd-and-why-should-you-make-the-effort.md";
  slug: "2015-07-07-what-does-it-take-to-succeed-with-tdd-and-why-should-you-make-the-effort";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-07-16-date-related-tests-failing-on-one-environment-and-passing-on-another-make-sure-your-timezone-is-always-the-same.md": {
	id: "2015-07-16-date-related-tests-failing-on-one-environment-and-passing-on-another-make-sure-your-timezone-is-always-the-same.md";
  slug: "2015-07-16-date-related-tests-failing-on-one-environment-and-passing-on-another-make-sure-your-timezone-is-always-the-same";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-07-27-fixing-docker-error-no-space-left-on-device-by-increasing-the-size-of-your-coreos-vm.md": {
	id: "2015-07-27-fixing-docker-error-no-space-left-on-device-by-increasing-the-size-of-your-coreos-vm.md";
  slug: "2015-07-27-fixing-docker-error-no-space-left-on-device-by-increasing-the-size-of-your-coreos-vm";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-09-11-debugging-a-hanging-php-script.md": {
	id: "2015-09-11-debugging-a-hanging-php-script.md";
  slug: "2015-09-11-debugging-a-hanging-php-script";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-10-09-making-sure-no-two-features-define-the-same-permission.md": {
	id: "2015-10-09-making-sure-no-two-features-define-the-same-permission.md";
  slug: "2015-10-09-making-sure-no-two-features-define-the-same-permission";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-10-13-detecting-overridden-features-in-an-automated-test.md": {
	id: "2015-10-13-detecting-overridden-features-in-an-automated-test.md";
  slug: "2015-10-13-detecting-overridden-features-in-an-automated-test";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-10-27-sed-for-changing-text-in-a-file.md": {
	id: "2015-10-27-sed-for-changing-text-in-a-file.md";
  slug: "2015-10-27-sed-for-changing-text-in-a-file";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-11-08-get-the-directory-where-a-script-resides-and-where-it-was-called-from.md": {
	id: "2015-11-08-get-the-directory-where-a-script-resides-and-where-it-was-called-from.md";
  slug: "2015-11-08-get-the-directory-where-a-script-resides-and-where-it-was-called-from";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-11-16-gitsubmodulizing-and-gitflow.md": {
	id: "2015-11-16-gitsubmodulizing-and-gitflow.md";
  slug: "2015-11-16-gitsubmodulizing-and-gitflow";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2015-12-18-search-and-replace-on-the-command-line.md": {
	id: "2015-12-18-search-and-replace-on-the-command-line.md";
  slug: "2015-12-18-search-and-replace-on-the-command-line";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-02-09-compass-sass-to-css-using-docker.md": {
	id: "2016-02-09-compass-sass-to-css-using-docker.md";
  slug: "2016-02-09-compass-sass-to-css-using-docker";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-02-12-cleaning-up-after-a-failed-bash-script.md": {
	id: "2016-02-12-cleaning-up-after-a-failed-bash-script.md";
  slug: "2016-02-12-cleaning-up-after-a-failed-bash-script";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-02-23-converting-an-array-to-php-code.md": {
	id: "2016-02-23-converting-an-array-to-php-code.md";
  slug: "2016-02-23-converting-an-array-to-php-code";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-04-25-adding-profiling-to-your-d7-simpletests.md": {
	id: "2016-04-25-adding-profiling-to-your-d7-simpletests.md";
  slug: "2016-04-25-adding-profiling-to-your-d7-simpletests";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-05-08-using-git-bisect-to-determine-when-a-failure-was-introduced.md": {
	id: "2016-05-08-using-git-bisect-to-determine-when-a-failure-was-introduced.md";
  slug: "2016-05-08-using-git-bisect-to-determine-when-a-failure-was-introduced";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-07-13-systemd-as-a-replacement-for-cron-every-10-seconds.md": {
	id: "2016-07-13-systemd-as-a-replacement-for-cron-every-10-seconds.md";
  slug: "2016-07-13-systemd-as-a-replacement-for-cron-every-10-seconds";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-09-19-using-docker-to-evaluate-patch-or-develop-drupal-modules.md": {
	id: "2016-09-19-using-docker-to-evaluate-patch-or-develop-drupal-modules.md";
  slug: "2016-09-19-using-docker-to-evaluate-patch-or-develop-drupal-modules";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-09-30-migrating-drupal-jekyll.md": {
	id: "2016-09-30-migrating-drupal-jekyll.md";
  slug: "2016-09-30-migrating-drupal-jekyll";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-10-04-get-docker-container-port.md": {
	id: "2016-10-04-get-docker-container-port.md";
  slug: "2016-10-04-get-docker-container-port";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-10-30-know-when-not-to-use-drupal.md": {
	id: "2016-10-30-know-when-not-to-use-drupal.md";
  slug: "2016-10-30-know-when-not-to-use-drupal";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-11-14-docker-compose-cp.md": {
	id: "2016-11-14-docker-compose-cp.md";
  slug: "2016-11-14-docker-compose-cp";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-11-28-install-docker-and-compose-on-ubuntu.md": {
	id: "2016-11-28-install-docker-and-compose-on-ubuntu.md";
  slug: "2016-11-28-install-docker-and-compose-on-ubuntu";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2016-12-05-final-url.md": {
	id: "2016-12-05-final-url.md";
  slug: "2016-12-05-final-url";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2017-02-28-same-module-drupal-7-and-8.md": {
	id: "2017-02-28-same-module-drupal-7-and-8.md";
  slug: "2017-02-28-same-module-drupal-7-and-8";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2017-10-03-letsencrypt-https-drupal-docker.md": {
	id: "2017-10-03-letsencrypt-https-drupal-docker.md";
  slug: "2017-10-03-letsencrypt-https-drupal-docker";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2017-10-06-letsencrypt-docker-compose.md": {
	id: "2017-10-06-letsencrypt-docker-compose.md";
  slug: "2017-10-06-letsencrypt-docker-compose";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2017-11-17-babel.md": {
	id: "2017-11-17-babel.md";
  slug: "2017-11-17-babel";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2017-12-18-migrating-webforms-drupal7-to-drupal8.md": {
	id: "2017-12-18-migrating-webforms-drupal7-to-drupal8.md";
  slug: "2017-12-18-migrating-webforms-drupal7-to-drupal8";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2018-01-24-caching-drupal-8-rest-resource.md": {
	id: "2018-01-24-caching-drupal-8-rest-resource.md";
  slug: "2018-01-24-caching-drupal-8-rest-resource";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2018-02-23-microsoft-mozaik.md": {
	id: "2018-02-23-microsoft-mozaik.md";
  slug: "2018-02-23-microsoft-mozaik";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2018-02-25-dell-no-toner.md": {
	id: "2018-02-25-dell-no-toner.md";
  slug: "2018-02-25-dell-no-toner";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2018-04-07-fast-local-d8-core-patch-dev-testing.md": {
	id: "2018-04-07-fast-local-d8-core-patch-dev-testing.md";
  slug: "2018-04-07-fast-local-d8-core-patch-dev-testing";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2018-10-05-https-acquia-stage.md": {
	id: "2018-10-05-https-acquia-stage.md";
  slug: "2018-10-05-https-acquia-stage";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2018-10-27-local-https-docker-compose.md": {
	id: "2018-10-27-local-https-docker-compose.md";
  slug: "2018-10-27-local-https-docker-compose";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2019-02-20-screen.md": {
	id: "2019-02-20-screen.md";
  slug: "2019-02-20-screen";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2019-03-04-accounting.md": {
	id: "2019-03-04-accounting.md";
  slug: "2019-03-04-accounting";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2019-03-14-mailhog.md": {
	id: "2019-03-14-mailhog.md";
  slug: "2019-03-14-mailhog";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2019-04-01-infinite-redirect.md": {
	id: "2019-04-01-infinite-redirect.md";
  slug: "2019-04-01-infinite-redirect";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2019-04-07-accessibility.md": {
	id: "2019-04-07-accessibility.md";
  slug: "2019-04-07-accessibility";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2019-04-10-quickbooks.md": {
	id: "2019-04-10-quickbooks.md";
  slug: "2019-04-10-quickbooks";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2019-06-02-data-studio-filters.md": {
	id: "2019-06-02-data-studio-filters.md";
  slug: "2019-06-02-data-studio-filters";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2019-10-16-unit-testing.md": {
	id: "2019-10-16-unit-testing.md";
  slug: "2019-10-16-unit-testing";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2019-12-03-ecouter-des-fichiers-de-musique-de-votre-mac-sur-votre-telephone-android.md": {
	id: "2019-12-03-ecouter-des-fichiers-de-musique-de-votre-mac-sur-votre-telephone-android.md";
  slug: "2019-12-03-ecouter-des-fichiers-de-musique-de-votre-mac-sur-votre-telephone-android";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2020-04-09-currency.md": {
	id: "2020-04-09-currency.md";
  slug: "2020-04-09-currency";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2020-04-22-kubernetes.md": {
	id: "2020-04-22-kubernetes.md";
  slug: "2020-04-22-kubernetes";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2020-04-25-transferwise-dates.md": {
	id: "2020-04-25-transferwise-dates.md";
  slug: "2020-04-25-transferwise-dates";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2020-05-12-weighted.md": {
	id: "2020-05-12-weighted.md";
  slug: "2020-05-12-weighted";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2020-08-27-could-not-save.md": {
	id: "2020-08-27-could-not-save.md";
  slug: "2020-08-27-could-not-save";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2020-11-02-epaiement-csmb.md": {
	id: "2020-11-02-epaiement-csmb.md";
  slug: "2020-11-02-epaiement-csmb";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2020-11-05-traccar-evaluation.md": {
	id: "2020-11-05-traccar-evaluation.md";
  slug: "2020-11-05-traccar-evaluation";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2021-01-20-ci.md": {
	id: "2021-01-20-ci.md";
  slug: "2021-01-20-ci";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2021-01-29-hook-update-n.md": {
	id: "2021-01-29-hook-update-n.md";
  slug: "2021-01-29-hook-update-n";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2021-06-10-weighed-multiple.md": {
	id: "2021-06-10-weighed-multiple.md";
  slug: "2021-06-10-weighed-multiple";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2021-07-19-revenge-of-simple.md": {
	id: "2021-07-19-revenge-of-simple.md";
  slug: "2021-07-19-revenge-of-simple";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2021-11-17-m1-php-speed-test.md": {
	id: "2021-11-17-m1-php-speed-test.md";
  slug: "2021-11-17-m1-php-speed-test";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2022-01-27-spreadsheet-vlookup-not-reference.md": {
	id: "2022-01-27-spreadsheet-vlookup-not-reference.md";
  slug: "2022-01-27-spreadsheet-vlookup-not-reference";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2022-02-07-list-handler.md": {
	id: "2022-02-07-list-handler.md";
  slug: "2022-02-07-list-handler";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2022-02-27-drupal-translations.md": {
	id: "2022-02-27-drupal-translations.md";
  slug: "2022-02-27-drupal-translations";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2022-03-24-docker-windows.md": {
	id: "2022-03-24-docker-windows.md";
  slug: "2022-03-24-docker-windows";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2022-03-25-php-apache-different-containers.md": {
	id: "2022-03-25-php-apache-different-containers.md";
  slug: "2022-03-25-php-apache-different-containers";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2022-04-19-phone-verification-drupal.md": {
	id: "2022-04-19-phone-verification-drupal.md";
  slug: "2022-04-19-phone-verification-drupal";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2022-04-21-alpine-docker.md": {
	id: "2022-04-21-alpine-docker.md";
  slug: "2022-04-21-alpine-docker";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2022-04-22-mediawiki-customizing-tinymce.md": {
	id: "2022-04-22-mediawiki-customizing-tinymce.md";
  slug: "2022-04-22-mediawiki-customizing-tinymce";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2022-06-14-install-docker-on-ubuntu.md": {
	id: "2022-06-14-install-docker-on-ubuntu.md";
  slug: "2022-06-14-install-docker-on-ubuntu";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2023-03-28-using-jenkins-plot-plugin-to-graph-data.md": {
	id: "2023-03-28-using-jenkins-plot-plugin-to-graph-data.md";
  slug: "2023-03-28-using-jenkins-plot-plugin-to-graph-data";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2023-06-16-market-vs-limit-price.md": {
	id: "2023-06-16-market-vs-limit-price.md";
  slug: "2023-06-16-market-vs-limit-price";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2023-11-15-github-pages-https-bare-www.md": {
	id: "2023-11-15-github-pages-https-bare-www.md";
  slug: "2023-11-15-github-pages-https-bare-www";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2024-06-19-gtm-sous-domaines.md": {
	id: "2024-06-19-gtm-sous-domaines.md";
  slug: "2024-06-19-gtm-sous-domaines";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2024-08-16-cache-drupal.md": {
	id: "2024-08-16-cache-drupal.md";
  slug: "2024-08-16-cache-drupal";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2024-09-08-once-context-javascript-drupal.md": {
	id: "2024-09-08-once-context-javascript-drupal.md";
  slug: "2024-09-08-once-context-javascript-drupal";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2024-12-17-purge.md": {
	id: "2024-12-17-purge.md";
  slug: "2024-12-17-purge";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2025-01-19-drupal-langues-dialectes.md": {
	id: "2025-01-19-drupal-langues-dialectes.md";
  slug: "2025-01-19-drupal-langues-dialectes";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2025-04-01-abtest.md": {
	id: "2025-04-01-abtest.md";
  slug: "2025-04-01-abtest";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2025-08-25-drupal-language-fallback.md": {
	id: "2025-08-25-drupal-language-fallback.md";
  slug: "2025-08-25-drupal-language-fallback";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2026-04-23-ddev-drupal-playwright.md": {
	id: "2026-04-23-ddev-drupal-playwright.md";
  slug: "2026-04-23-ddev-drupal-playwright";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
"2026-05-04-playwright-docker.md": {
	id: "2026-05-04-playwright-docker.md";
  slug: "2026-05-04-playwright-docker";
  body: string;
  collection: "blog";
  data: InferEntrySchema<"blog">
} & { render(): Render[".md"] };
};
"pages": {
"blog.md": {
	id: "blog.md";
  slug: "blog";
  body: string;
  collection: "pages";
  data: InferEntrySchema<"pages">
} & { render(): Render[".md"] };
"drupal.md": {
	id: "drupal.md";
  slug: "drupal";
  body: string;
  collection: "pages";
  data: InferEntrySchema<"pages">
} & { render(): Render[".md"] };
"environment.md": {
	id: "environment.md";
  slug: "environment";
  body: string;
  collection: "pages";
  data: InferEntrySchema<"pages">
} & { render(): Render[".md"] };
"home.md": {
	id: "home.md";
  slug: "home";
  body: string;
  collection: "pages";
  data: InferEntrySchema<"pages">
} & { render(): Render[".md"] };
"projects.md": {
	id: "projects.md";
  slug: "projects";
  body: string;
  collection: "pages";
  data: InferEntrySchema<"pages">
} & { render(): Render[".md"] };
"services.md": {
	id: "services.md";
  slug: "services";
  body: string;
  collection: "pages";
  data: InferEntrySchema<"pages">
} & { render(): Render[".md"] };
"static.md": {
	id: "static.md";
  slug: "static";
  body: string;
  collection: "pages";
  data: InferEntrySchema<"pages">
} & { render(): Render[".md"] };
"studies.md": {
	id: "studies.md";
  slug: "studies";
  body: string;
  collection: "pages";
  data: InferEntrySchema<"pages">
} & { render(): Render[".md"] };
};
"projects": {
"convert_media_tags_to_markup.md": {
	id: "convert_media_tags_to_markup.md";
  slug: "convert_media_tags_to_markup";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-acquia-cli.md": {
	id: "docker-acquia-cli.md";
  slug: "docker-acquia-cli";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-ava.md": {
	id: "docker-ava.md";
  slug: "docker-ava";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-broken-link-checker.md": {
	id: "docker-broken-link-checker.md";
  slug: "docker-broken-link-checker";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-browsertesting.md": {
	id: "docker-browsertesting.md";
  slug: "docker-browsertesting";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-clone-site.md": {
	id: "docker-clone-site.md";
  slug: "docker-clone-site";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-compresspdf.md": {
	id: "docker-compresspdf.md";
  slug: "docker-compresspdf";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-cordova.md": {
	id: "docker-cordova.md";
  slug: "docker-cordova";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-css-lint.md": {
	id: "docker-css-lint.md";
  slug: "docker-css-lint";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-doctl.md": {
	id: "docker-doctl.md";
  slug: "docker-doctl";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-drupal.md": {
	id: "docker-drupal.md";
  slug: "docker-drupal";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-geoipupdate.md": {
	id: "docker-geoipupdate.md";
  slug: "docker-geoipupdate";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-gh-cli.md": {
	id: "docker-gh-cli.md";
  slug: "docker-gh-cli";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-html-validate.md": {
	id: "docker-html-validate.md";
  slug: "docker-html-validate";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-jenkins-helm.md": {
	id: "docker-jenkins-helm.md";
  slug: "docker-jenkins-helm";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-jenkins.md": {
	id: "docker-jenkins.md";
  slug: "docker-jenkins";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-js-lint.md": {
	id: "docker-js-lint.md";
  slug: "docker-js-lint";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-json-lint.md": {
	id: "docker-json-lint.md";
  slug: "docker-json-lint";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-ledger.md": {
	id: "docker-ledger.md";
  slug: "docker-ledger";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-markdown-lint.md": {
	id: "docker-markdown-lint.md";
  slug: "docker-markdown-lint";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-md2html.md": {
	id: "docker-md2html.md";
  slug: "docker-md2html";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-mockhttp.md": {
	id: "docker-mockhttp.md";
  slug: "docker-mockhttp";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-pa11y.md": {
	id: "docker-pa11y.md";
  slug: "docker-pa11y";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-php-lint.md": {
	id: "docker-php-lint.md";
  slug: "docker-php-lint";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-phpstan-drupal.md": {
	id: "docker-phpstan-drupal.md";
  slug: "docker-phpstan-drupal";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-phpunit.md": {
	id: "docker-phpunit.md";
  slug: "docker-phpunit";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-purgecss.md": {
	id: "docker-purgecss.md";
  slug: "docker-purgecss";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-python-lint.md": {
	id: "docker-python-lint.md";
  slug: "docker-python-lint";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-sass-lint.md": {
	id: "docker-sass-lint.md";
  slug: "docker-sass-lint";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-shell-lint.md": {
	id: "docker-shell-lint.md";
  slug: "docker-shell-lint";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-terminus.md": {
	id: "docker-terminus.md";
  slug: "docker-terminus";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-translator.md": {
	id: "docker-translator.md";
  slug: "docker-translator";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-typescript.md": {
	id: "docker-typescript.md";
  slug: "docker-typescript";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-webgrind.md": {
	id: "docker-webgrind.md";
  slug: "docker-webgrind";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"docker-yaml-lint.md": {
	id: "docker-yaml-lint.md";
  slug: "docker-yaml-lint";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"entity_inherit.md": {
	id: "entity_inherit.md";
  slug: "entity_inherit";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"eventbrite_one_way_sync.md": {
	id: "eventbrite_one_way_sync.md";
  slug: "eventbrite_one_way_sync";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"expose_status.md": {
	id: "expose_status.md";
  slug: "expose_status";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"multiaccess.md": {
	id: "multiaccess.md";
  slug: "multiaccess";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"realistic_dummy_content.md": {
	id: "realistic_dummy_content.md";
  slug: "realistic_dummy_content";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"uli_custom_workflow.md": {
	id: "uli_custom_workflow.md";
  slug: "uli_custom_workflow";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"watchdog_watchdog.md": {
	id: "watchdog_watchdog.md";
  slug: "watchdog_watchdog";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
"webhook_receiver.md": {
	id: "webhook_receiver.md";
  slug: "webhook_receiver";
  body: string;
  collection: "projects";
  data: InferEntrySchema<"projects">
} & { render(): Render[".md"] };
};
"studies": {
"beh.md": {
	id: "beh.md";
  slug: "beh";
  body: string;
  collection: "studies";
  data: InferEntrySchema<"studies">
} & { render(): Render[".md"] };
"ignite.md": {
	id: "ignite.md";
  slug: "ignite";
  body: string;
  collection: "studies";
  data: InferEntrySchema<"studies">
} & { render(): Render[".md"] };
"lehub.md": {
	id: "lehub.md";
  slug: "lehub";
  body: string;
  collection: "studies";
  data: InferEntrySchema<"studies">
} & { render(): Render[".md"] };
"profs.md": {
	id: "profs.md";
  slug: "profs";
  body: string;
  collection: "studies";
  data: InferEntrySchema<"studies">
} & { render(): Render[".md"] };
"steward.md": {
	id: "steward.md";
  slug: "steward";
  body: string;
  collection: "studies";
  data: InferEntrySchema<"studies">
} & { render(): Render[".md"] };
"tdj.md": {
	id: "tdj.md";
  slug: "tdj";
  body: string;
  collection: "studies";
  data: InferEntrySchema<"studies">
} & { render(): Render[".md"] };
"vgp.md": {
	id: "vgp.md";
  slug: "vgp";
  body: string;
  collection: "studies";
  data: InferEntrySchema<"studies">
} & { render(): Render[".md"] };
};

	};

	type DataEntryMap = {
		
	};

	type AnyEntryMap = ContentEntryMap & DataEntryMap;

	export type ContentConfig = typeof import("../src/content/config.js");
}
