import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";
import {
  FIXTURE_DETAILS,
  FIXTURE_DICTIONARY,
} from "../../lib/search/fixture-dictionary";
import {
  DETAIL_FILE_URLS,
  DICTIONARY_FILE_URLS,
} from "../data/dictionary-files";
import type {
  DetailFileName,
  DictionaryFileName,
} from "../data/dictionary-schemas";

/** how many times each file has been requested since the last reset */
export const requestCounts: Record<DictionaryFileName, number> = {
  lemmas: 0,
  roots: 0,
  patterns: 0,
  labels: 0,
  forms: 0,
};

/** how many times each detail file has been requested since the last reset */
export const detailRequestCounts: Record<DetailFileName, number> = {
  moreMeanings: 0,
  etymology: 0,
  wordForms: 0,
};

const DETAIL_FILE_NAMES: DetailFileName[] = [
  "moreMeanings",
  "etymology",
  "wordForms",
];

const FILE_NAMES: DictionaryFileName[] = [
  "lemmas",
  "roots",
  "patterns",
  "labels",
  "forms",
];

/**
 * a handler that serves one fixture file, and counts the requests.
 * @param fileName which file
 * @param body what to send instead of the fixture, to fake a bad file
 * @returns an msw handler
 */
export function fileHandler(fileName: DictionaryFileName, body?: unknown) {
  return http.get(`*${DICTIONARY_FILE_URLS[fileName]}`, () => {
    requestCounts[fileName] += 1;
    return HttpResponse.json(body ?? FIXTURE_DICTIONARY[fileName]);
  });
}

/**
 * a handler that fails one file with a server error.
 * @param fileName which file
 * @returns an msw handler
 */
export function failingFileHandler(fileName: DictionaryFileName) {
  return http.get(`*${DICTIONARY_FILE_URLS[fileName]}`, () => {
    requestCounts[fileName] += 1;
    return new HttpResponse(null, { status: 500 });
  });
}

/**
 * a handler that serves one detail file, and counts the requests.
 * @param fileName which detail file
 * @param body what to send instead of the fixture, to fake a bad file
 * @returns an msw handler
 */
export function detailFileHandler(fileName: DetailFileName, body?: unknown) {
  return http.get(`*${DETAIL_FILE_URLS[fileName]}`, () => {
    detailRequestCounts[fileName] += 1;
    return HttpResponse.json(body ?? FIXTURE_DETAILS[fileName]);
  });
}

/**
 * a handler that fails one detail file with a server error.
 * @param fileName which detail file
 * @returns an msw handler
 */
export function failingDetailFileHandler(fileName: DetailFileName) {
  return http.get(`*${DETAIL_FILE_URLS[fileName]}`, () => {
    detailRequestCounts[fileName] += 1;
    return new HttpResponse(null, { status: 500 });
  });
}

/** serves the small fixture dictionary for every file. tests swap handlers with `server.use`. */
export const dictionaryServer = setupServer(
  ...FILE_NAMES.map((fileName) => fileHandler(fileName)),
  ...DETAIL_FILE_NAMES.map((fileName) => detailFileHandler(fileName)),
);

/** zeroes the request counts, for a `beforeEach` */
export function resetRequestCounts(): void {
  for (const fileName of FILE_NAMES) {
    requestCounts[fileName] = 0;
  }
  for (const fileName of DETAIL_FILE_NAMES) {
    detailRequestCounts[fileName] = 0;
  }
}
