import { ProgressProps, ExtensionAttachTo, Extension } from '@backstage/frontend-plugin-api';
interface First { label: string }
interface Second extends Before, After { label: string }
class Third implements Other { }
// TODO(backstage-codemod): ExtensionAttachTo was removed from @backstage/frontend-plugin-api in 1.57; replace it in this extends/implements clause manually.
interface Attach extends ExtensionAttachTo { extra: boolean }
type Attachment = Extension<unknown>['attachTo'];
// TODO(backstage-codemod): ProgressProps was removed from @backstage/frontend-plugin-api in 1.57; remove it from this extends/implements clause manually.
interface Commented extends Before, /* keep */ ProgressProps {}
