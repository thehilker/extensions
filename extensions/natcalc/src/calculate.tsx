import { List, ActionPanel, Action, Icon } from "@raycast/api";
import { useState } from "react";
import { parse } from "./engine";

export default function Command() {
  const [query, setQuery] = useState("");
  const result = query.trim() ? parse(query) : null;

  return (
    <List
      searchBarPlaceholder="15% tip on $85, 5 miles in km, sqrt(144), 250k * 3 …"
      onSearchTextChange={setQuery}
      filtering={false}
      throttle
    >
      {result ? (
        <List.Section title="Result">
          <List.Item
            title={result.display}
            subtitle={result.explanation}
            icon={Icon.Calculator}
            actions={
              <ActionPanel>
                <Action.CopyToClipboard
                  title="Copy Result"
                  content={result.copyValue ?? result.display}
                />
                <Action.Paste
                  title="Paste Result"
                  content={result.copyValue ?? result.display}
                  shortcut={{ modifiers: ["cmd", "shift"], key: "enter" }}
                />
                <Action.CopyToClipboard
                  title="Copy Raw Number"
                  content={String(result.value)}
                  shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
                />
              </ActionPanel>
            }
          />
          {result.details?.map((detail, i) => (
            <List.Item
              key={i}
              title={detail.label}
              accessories={[{ text: detail.value }]}
              icon={Icon.ArrowRight}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard
                    title={`Copy ${detail.label}`}
                    content={detail.value}
                  />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      ) : query.trim() ? (
        <List.EmptyView
          title="Couldn't parse that"
          description="Try a different phrasing"
          icon={Icon.XMarkCircle}
        />
      ) : (
        <List.EmptyView
          title="natcalc"
          description={[
            "Type a natural language calculation:",
            "",
            "  15% tip on $85",
            "  25% off $80",
            "  $200 split 4 ways",
            "  6 weeks at 32 hrs/week at $24/hr",
            "  5 miles in km",
            "  100 fahrenheit to celsius",
            "  sqrt(144) + 2^3",
            "  avg(85, 90, 78, 92)",
            "  250k * 3",
            "  half of 500",
            "  5!",
            "  255 as hex",
          ].join("\n")}
          icon={Icon.Calculator}
        />
      )}
    </List>
  );
}
