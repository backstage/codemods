import { MockFetchApi, mockApis } from '@backstage/frontend-test-utils';
type ReturnType<T> = T;
// TODO(backstage-codemod): MockFetchApi was removed from @backstage/frontend-test-utils in 1.57; replace it with a type derived from mockApis.fetch manually (shadowed or imported utility type: ReturnType).
type Fetch = MockFetchApi;
type Options = NonNullable<Parameters<typeof mockApis.fetch>[0]>;
