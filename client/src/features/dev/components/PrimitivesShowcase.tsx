import type { ReactNode } from "react";
import { ChevronDownIcon, PlusIcon, Share2Icon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const Demo = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="rounded-panel bg-surface p-5 shadow-e1 ring-1 ring-line">
    <h3 className="mb-4 text-small font-semibold text-dim">{title}</h3>
    {children}
  </div>
);

/** Every shadcn/ui primitive we ship, themed from tokens. */
const PrimitivesShowcase = () => (
  <div className="grid gap-4 lg:grid-cols-2">
    <Demo title="Button">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="volt">Start draft</Button>
        <Button>Save squad</Button>
        <Button variant="secondary">Formation</Button>
        <Button variant="outline">Share</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive">
          <Trash2Icon /> Delete
        </Button>
        <Button variant="link">View all</Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button size="lg" variant="volt">
          Large CTA
        </Button>
        <Button size="icon" variant="secondary" aria-label="Add player">
          <PlusIcon />
        </Button>
        <Button disabled>Disabled</Button>
      </div>
    </Demo>

    <Demo title="Badge">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="volt">Live</Badge>
        <Badge>New</Badge>
        <Badge variant="secondary">4-3-3</Badge>
        <Badge variant="outline">Public</Badge>
        <Badge variant="destructive">Injured</Badge>
      </div>
      <h3 className="mt-6 mb-3 text-small font-semibold text-dim">Input</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        <Input placeholder="Search players" aria-label="Search players" />
        <Input defaultValue="Night Owls XI" aria-label="Squad name" />
        <Input placeholder="Disabled" disabled aria-label="Disabled input" />
        <Input defaultValue="ab" aria-invalid aria-label="Invalid input" />
      </div>
    </Demo>

    <Demo title="Tabs">
      <Tabs defaultValue="squad">
        <TabsList>
          <TabsTrigger value="squad">Squad</TabsTrigger>
          <TabsTrigger value="bench">Bench</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
        </TabsList>
        <TabsContent value="squad" className="pt-2 text-dim">
          11 of 11 picked · Chemistry 31
        </TabsContent>
        <TabsContent value="bench" className="pt-2 text-dim">
          7 substitutes
        </TabsContent>
        <TabsContent value="stats" className="pt-2 text-dim">
          OVR 86
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="all" className="mt-5">
        <TabsList variant="line">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="gk">GK</TabsTrigger>
          <TabsTrigger value="def">DEF</TabsTrigger>
          <TabsTrigger value="mid">MID</TabsTrigger>
          <TabsTrigger value="fwd">FWD</TabsTrigger>
        </TabsList>
      </Tabs>
    </Demo>

    <Demo title="Tooltip · Dropdown menu">
      <div className="flex flex-wrap items-center gap-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Share squad">
              <Share2Icon />
            </Button>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>Copy share link</TooltipContent>
        </Tooltip>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">
              Squad actions <ChevronDownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" sideOffset={6} className="w-52">
            <DropdownMenuLabel>Night Owls XI</DropdownMenuLabel>
            <DropdownMenuItem>
              Rename <DropdownMenuShortcut>R</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Duplicate <DropdownMenuShortcut>D</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>Make public</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Delete squad</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Demo>

    <Demo title="Dialog · Sheet · Toast">
      <div className="flex flex-wrap items-center gap-2">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete this squad?</DialogTitle>
              <DialogDescription>
                Night Owls XI and its share link will be gone for good.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Keep it</Button>
              </DialogClose>
              <Button variant="destructive">Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">Open sheet</Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Pick a striker</SheetTitle>
              <SheetDescription>Filtered by ST · sorted by rating.</SheetDescription>
            </SheetHeader>
            <div className="space-y-2 px-4">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14" />
              ))}
            </div>
            <SheetFooter>
              <Button variant="volt">Confirm pick</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
        <Button variant="secondary" onClick={() => toast.success("Squad saved")}>
          Success toast
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.error("Couldn't save", { description: "Check your connection and retry." })
          }
        >
          Error toast
        </Button>
      </div>
    </Demo>

    <Demo title="Skeleton">
      <div className="flex items-center gap-4">
        <Skeleton className="aspect-5/7 w-20 rounded-panel" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    </Demo>
  </div>
);

export default PrimitivesShowcase;
