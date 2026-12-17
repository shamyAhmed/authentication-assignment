import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/** Opens a route (or a whole controller) to callers without a token. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
