import { useId, useState, type FormEvent } from "react";
import { FileSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Game, type GlobalsInterface } from "@/data/globals/globals";
import type { ParsedLevelDataFile } from "@/editor/loadLogic/parseLevelDataFile";
import type { Result } from "neverthrow";
import { getCarouselGames } from "./gameCarouselConfig";
import { importParserSchema, inspectImportedFile, type FileInspection, type ImportParser } from "./inspectImportedFile";
import { AirWingsTerrainPreview } from "./AirWingsTerrainPreview";

const games = getCarouselGames(true);
const selectClass = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground";

interface ImportAnyTypeCardProps {
  parseLevel: (
    file: Blob,
    game: GlobalsInterface,
    companionTextureFile?: File,
  ) => Promise<Result<ParsedLevelDataFile, string>>;
  onLevelImported: (file: File) => void;
}

export function ImportAnyTypeCard({ parseLevel, onLevelImported }: ImportAnyTypeCardProps) {
  const id = useId();
  const [file, setFile] = useState<File>();
  const [parser, setParser] = useState<ImportParser>("level");
  const [gameName, setGameName] = useState("");
  const [tileset, setTileset] = useState<File>();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<Result<FileInspection, string>>();
  const game = games.find(({ title }) => title === gameName)?.globals;
  const needsTileset = parser === "level" && game?.GAME_TYPE === Game.MIGHTY_MIKE;
  const canSubmit = file !== undefined && (parser !== "level" || (game && (!needsTileset || tileset)));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || pending || !canSubmit) return;
    setPending(true);
    setFeedback(undefined);
    if (parser === "level" && game) {
      const result = await parseLevel(file, game, needsTileset ? tileset : undefined);
      setFeedback(result.map(() => ({ fields: [], detail: "Level opened." })));
      if (result.isOk()) onLevelImported(file);
    } else if (parser !== "level") {
      setFeedback(await inspectImportedFile(file, parser));
    }
    setPending(false);
  }

  return (
    <Card className="flex h-full min-h-0 flex-col overflow-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <FileSearch aria-hidden="true" className="size-5 shrink-0" />
          Import any type
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit}>
          <fieldset disabled={pending} className="min-w-0 space-y-4">
            <div className="space-y-2">
              <Label htmlFor={id + "-file"}>File</Label>
              <Input id={id + "-file"} type="file" onChange={(event) => {
                setFile(event.currentTarget.files?.[0]);
                setFeedback(undefined);
              }} />
            </div>
            <div className="space-y-2">
              <Label htmlFor={id + "-parser"}>Parser</Label>
              <select id={id + "-parser"} className={selectClass} value={parser} onChange={(event) => {
                const selected = importParserSchema.safeParse(event.currentTarget.value);
                if (selected.success) setParser(selected.data);
                setFeedback(undefined);
              }}>
                <option value="level">Level file</option>
                <option value="air-wings-terrain">Air Wings terrain (.ster)</option>
                <option value="air-wings-skeleton">Air Wings skeleton header</option>
                <option value="bg3x">Air Wings BG3X model</option>
              </select>
            </div>
            {parser === "level" && (
              <div className="space-y-2">
                <Label htmlFor={id + "-game"}>Game</Label>
                <select id={id + "-game"} className={selectClass} value={gameName} onChange={(event) => {
                  setGameName(event.currentTarget.value);
                  setFeedback(undefined);
                }}>
                  <option value="">Select a game</option>
                  {games.map(({ title }) => <option key={title}>{title}</option>)}
                </select>
              </div>
            )}
            {needsTileset && (
              <div className="space-y-2">
                <Label htmlFor={id + "-tileset"}>Mighty Mike companion tileset</Label>
                <Input id={id + "-tileset"} type="file" onChange={(event) => {
                  setTileset(event.currentTarget.files?.[0]);
                  setFeedback(undefined);
                }} />
              </div>
            )}
            <Button type="submit" disabled={!canSubmit}>
              {pending ? "Parsing…" : parser === "level" ? "Open level" : "Inspect file"}
            </Button>
          </fieldset>
        </form>
        {feedback?.isErr() && <p role="alert" className="mt-4 break-words text-sm text-destructive">{feedback.error}</p>}
        {feedback?.isOk() && (
          <div role="status" className="mt-4 space-y-3 border-t pt-4 text-sm">
            {feedback.value.fields.length > 0 && (
              <dl className="space-y-2">
                {feedback.value.fields.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="font-medium">{label}</dt>
                    <dd className="break-all">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="text-muted-foreground">{feedback.value.detail}</p>
            {feedback.value.terrain && <AirWingsTerrainPreview terrain={feedback.value.terrain} />}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
