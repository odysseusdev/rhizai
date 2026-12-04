import { describe, expect, it } from "vitest";
import { rootUnderTemplate, toRegularRoot } from "./matcher";
import { parseTemplate, TEMPLATE_TEXTS, TEMPLATES } from "./templates";

describe("templates", () => {
  it("parses every template in the table, with unique ids", () => {
    expect(TEMPLATES).toHaveLength(TEMPLATE_TEXTS.length);
    expect(new Set(TEMPLATES.map((template) => template.id)).size).toBe(
      TEMPLATES.length,
    );
  });

  it("rejects a template with a missing or misordered root letter", () => {
    expect(() => parseTemplate("فع")).toThrow(/ف ع ل once each/);
    expect(() => parseTemplate("لعف")).toThrow(/ف ع ل once each/);
  });
});

describe("rootUnderTemplate", () => {
  it.each([
    ["فعل", "كَتْب", "ك ت ب"],
    ["فاعل", "كَاتِب", "ك ت ب"],
    ["فعال", "كِتَاب", "ك ت ب"],
    ["فعول", "دُرُوس", "د ر س"],
    ["فعيل", "كَبِير", "ك ب ر"],
    ["فعلة", "كَلِمَة", "ك ل م"],
    ["فعالة", "كِتَابَة", "ك ت ب"],
    ["أفعال", "أَقْلَام", "ق ل م"],
    ["أفعل", "أَكْبَر", "ك ب ر"],
    ["مفعل", "مَكْتَب", "ك ت ب"],
    ["مفعول", "مَكْتُوب", "ك ت ب"],
    ["مفاعل", "مَدَارِس", "د ر س"],
    ["مفاعيل", "مَفَاتِيح", "ف ت ح"],
    ["استفعال", "اِسْتِعْمَال", "ع م ل"],
    ["تفعيل", "تَعْلِيم", "ع ل م"],
    ["أفعال", "إِرْسَال", "ر س ل"],
    ["مستفعل", "مُسْتَقْبَل", "ق ب ل"],
  ])("lifts the root out of a %s word", (id, word, root) => {
    const template = TEMPLATES.find((candidate) => candidate.id === id);
    expect(template).toBeDefined();
    if (template !== undefined) {
      expect(rootUnderTemplate(word, template)).toBe(root);
    }
  });

  it("needs the shadda where the template doubles a letter", () => {
    const [intensive] = TEMPLATES.filter((template) => template.id === "فعّال");
    const [plain] = TEMPLATES.filter((template) => template.id === "فعال");
    if (intensive === undefined || plain === undefined) {
      throw new Error("table is missing a template");
    }
    expect(rootUnderTemplate("نَجَّار", intensive)).toBe("ن ج ر");
    // no shadda, so it is not an intensive word
    expect(rootUnderTemplate("نَجَار", intensive)).toBeNull();
    // a shadda in a plain slot is not a plain فعال word either
    expect(rootUnderTemplate("نَجَّار", plain)).toBeNull();
  });

  it("treats the long vowel letters as part of the pattern, not the root", () => {
    const [doer] = TEMPLATES.filter((template) => template.id === "فاعل");
    if (doer === undefined) {
      throw new Error("table is missing a template");
    }
    expect(rootUnderTemplate("كَاتِب", doer)).toBe("ك ت ب");
    // a word with a different letter where the alef goes does not fit
    expect(rootUnderTemplate("كَوتِب", doer)).toBeNull();
  });

  it("accepts any hamza form for a fixed alef or hamza", () => {
    const [comparative] = TEMPLATES.filter(
      (template) => template.id === "أفعل",
    );
    if (comparative === undefined) {
      throw new Error("table is missing a template");
    }
    expect(rootUnderTemplate("أَكْبَر", comparative)).toBe("ك ب ر");
    expect(rootUnderTemplate("اَكْبَر", comparative)).toBe("ك ب ر");
  });

  it("gives nothing when the word is the wrong length", () => {
    const [doer] = TEMPLATES.filter((template) => template.id === "فاعل");
    if (doer === undefined) {
      throw new Error("table is missing a template");
    }
    expect(rootUnderTemplate("كَاتِبَة", doer)).toBeNull();
  });
});

describe("toRegularRoot", () => {
  it("writes any hamza seat as ء", () => {
    expect(toRegularRoot(["أ", "ك", "ل"])).toBe("ء ك ل");
    expect(toRegularRoot(["س", "ؤ", "ل"])).toBe("س ء ل");
  });

  it("gives nothing for a root with a weak letter", () => {
    expect(toRegularRoot(["ق", "و", "ل"])).toBeNull();
    expect(toRegularRoot(["ب", "ن", "ي"])).toBeNull();
    expect(toRegularRoot(["ق", "ا", "ل"])).toBeNull();
    expect(toRegularRoot(["ر", "م", "ى"])).toBeNull();
  });
});
