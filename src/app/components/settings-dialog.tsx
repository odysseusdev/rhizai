import type { RefObject } from "react";
import { DialogSectionHeading } from "@/components/dialog-section-heading";
import { ReadingPreview } from "@/components/reading-preview";
import { SegmentedControl } from "@/components/segmented-control";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  ARABIC_FONT_LABELS,
  ARABIC_FONTS,
  ARABIC_SIZE_LABELS,
  ARABIC_SIZES,
  parseArabicFont,
  parseArabicSize,
} from "@/state/arabic-display";
import { useArabicDisplay } from "@/state/arabic-display-provider";
import {
  parseReadingMode,
  READING_MODE_LABELS,
  READING_MODES,
} from "@/state/reading-mode";
import { useReadingMode } from "@/state/reading-mode-provider";
import { parseThemeMode, THEME_LABELS, THEME_MODES } from "@/state/theme";
import { useTheme } from "@/state/theme-provider";
import {
  parseTransliterationStyle,
  TRANSLITERATION_STYLE_LABELS,
  TRANSLITERATION_STYLES,
} from "@/state/transliteration-style";
import { useTransliterationStyle } from "@/state/transliteration-style-provider";

type SettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** where focus goes when the modal closes. the menu popover is gone by then, so it is the menu button. */
  finalFocus: RefObject<HTMLElement | null>;
};

/**
 * the settings modal: the theme, then the reading section with a live preview, the reading mode, the arabic face and size, and the transliteration style.
 * the reading mode here is the same setting as the bottom bar button.
 * @param props the dialog props
 * @param props.open whether it is showing
 * @param props.onOpenChange called when it wants to open or close
 * @param props.finalFocus where focus returns on close
 * @returns the dialog element
 */
export function SettingsDialog({
  open,
  onOpenChange,
  finalFocus,
}: SettingsDialogProps): React.JSX.Element {
  const { mode: themeMode, setMode: setThemeMode } = useTheme();
  const { mode: readingMode, chooseMode } = useReadingMode();
  const { font, size, setFont, setSize } = useArabicDisplay();
  const { style, setStyle } = useTransliterationStyle();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        <DialogSectionHeading>Appearance</DialogSectionHeading>
        <SegmentedControl
          label="Theme"
          options={THEME_MODES.map((value) => ({
            value,
            label: THEME_LABELS[value],
          }))}
          value={themeMode}
          onChange={(value) => setThemeMode(parseThemeMode(value))}
        />
        <Separator />
        <DialogSectionHeading>Reading</DialogSectionHeading>
        <ReadingPreview />
        <SegmentedControl
          label="Reading mode"
          options={READING_MODES.map((value) => ({
            value,
            label: READING_MODE_LABELS[value],
          }))}
          value={readingMode}
          onChange={(value) => chooseMode(parseReadingMode(value))}
        />
        <SegmentedControl
          label="Arabic font"
          options={ARABIC_FONTS.map((value) => ({
            value,
            label: ARABIC_FONT_LABELS[value],
          }))}
          value={font}
          onChange={(value) => setFont(parseArabicFont(value))}
        />
        <SegmentedControl
          label="Arabic text size"
          options={ARABIC_SIZES.map((value) => ({
            value,
            label: ARABIC_SIZE_LABELS[value],
          }))}
          value={size}
          onChange={(value) => setSize(parseArabicSize(value))}
        />
        <SegmentedControl
          label="Transliteration"
          options={TRANSLITERATION_STYLES.map((value) => ({
            value,
            label: TRANSLITERATION_STYLE_LABELS[value],
          }))}
          value={style}
          onChange={(value) => setStyle(parseTransliterationStyle(value))}
        />
        <p className="text-muted-foreground">
          Settings are saved on this device.
        </p>
      </DialogContent>
    </Dialog>
  );
}
