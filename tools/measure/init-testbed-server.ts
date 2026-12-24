import '@angular/platform-server/init';
import {
  getTestBed,
  ɵgetCleanupHook as cleanupHook,
} from '@angular/core/testing';
import {
  platformServerTesting,
  ServerTestingModule,
} from '@angular/platform-server/testing';
import { afterEach, beforeEach } from 'vitest';

// Like ../testing/init-testbed.ts, with the DOM of server rendering: only to compare.
beforeEach(cleanupHook(false));
afterEach(cleanupHook(true));

getTestBed().initTestEnvironment(ServerTestingModule, platformServerTesting(), {
  errorOnUnknownElements: true,
  errorOnUnknownProperties: true,
});
