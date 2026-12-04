import { CalendarDate, parseZonedDateTime } from "@internationalized/date";
import * as dateInput from "@zag-js/date-input";
import Alpine from "alpinejs";

import { useZagPlugin } from "~/lib";

Alpine.magic("CalendarDate", () => CalendarDate);
Alpine.magic("parseZonedDateTime", () => parseZonedDateTime);

Alpine.plugin(useZagPlugin("date-input", dateInput));
