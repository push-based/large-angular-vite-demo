import {
  getTestBed,
  ɵgetCleanupHook as cleanupHook,
} from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeEach } from 'vitest';

// What `@angular/build:unit-test` did for us: reset TestBed around every test,
// and fail a test whose template names something that isn't there.
beforeEach(cleanupHook(false));
afterEach(cleanupHook(true));

getTestBed().initTestEnvironment(
  BrowserTestingModule,
  platformBrowserTesting(),
  { errorOnUnknownElements: true, errorOnUnknownProperties: true },
);
