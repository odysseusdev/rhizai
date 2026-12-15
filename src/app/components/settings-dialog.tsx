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
  ARABIC_FONT_SETTING,
  ARABIC_SIZE_SETTING,
} from "@/state/arabic-display";
import { useArabicDisplay } from "@/state/arabic-display-provider";
import { READING_MODE_SETTING } from "@/state/reading-mode";
import { useReadingMode } from "@/state/reading-mode-provider";
import { settingOptions } from "@/state/stored-setting";
import { THEME_SETTING } from "@/state/theme";
import { useTheme } from "@/state/theme-provider";
import { TRANSLITERATION_STYLE_SETTING } from "@/state/transliteration-style";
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
          options={settingOptions(THEME_SETTING)}
          value={themeMode}
          onChange={setThemeMode}
        />
        <Separator />
        <DialogSectionHeading>Reading</DialogSectionHeading>
        <ReadingPreview />
        <SegmentedControl
          label="Reading mode"
          options={settingOptions(READING_MODE_SETTING)}
          value={readingMode}
          onChange={chooseMode}
        />
        <SegmentedControl
          label="Arabic font"
          options={settingOptions(ARABIC_FONT_SETTING)}
          value={font}
          onChange={setFont}
        />
        <SegmentedControl
          label="Arabic text size"
          options={settingOptions(ARABIC_SIZE_SETTING)}
          value={size}
          onChange={setSize}
        />
        <SegmentedControl
          label="Transliteration"
          options={settingOptions(TRANSLITERATION_STYLE_SETTING)}
          value={style}
          onChange={setStyle}
        />
        <p className="text-muted-foreground">
          Settings are saved on this device.
        </p>
      </DialogContent>
    </Dialog>
  );
}
