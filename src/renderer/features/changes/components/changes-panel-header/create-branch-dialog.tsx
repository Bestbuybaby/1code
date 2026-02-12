import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "../../../../components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../../../../components/ui/dialog";
import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import { trpc } from "../../../../lib/trpc";
import { LuGitBranch } from "react-icons/lu";

interface CreateBranchDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	worktreePath: string;
	currentBranch: string;
}

export function CreateBranchDialog({
	open,
	onOpenChange,
	worktreePath,
	currentBranch,
}: CreateBranchDialogProps) {
	const [branchName, setBranchName] = useState("");
	const [baseBranch, setBaseBranch] = useState(currentBranch);

	// Update base branch when current branch changes or dialog opens
	useEffect(() => {
		if (open) {
			setBaseBranch(currentBranch);
			setBranchName("");
		}
	}, [open, currentBranch]);

	const createBranchMutation = trpc.changes.createBranch.useMutation({
		onSuccess: (data) => {
			toast.success(`Branch '${data.branchName}' created successfully`);
			onOpenChange(false);
		},
		onError: (error) => {
			toast.error(`Failed to create branch: ${error.message}`);
		},
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!branchName.trim()) return;

		createBranchMutation.mutate({
			projectPath: worktreePath,
			branchName: branchName.trim(),
			baseBranch: baseBranch.trim(),
		});
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[425px]">
				<DialogHeader>
					<DialogTitle>Create new branch</DialogTitle>
					<DialogDescription>
						Create a new branch based on another branch.
					</DialogDescription>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="grid gap-4 py-4">
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="name" className="text-right">
							Name
						</Label>
						<Input
							id="name"
							value={branchName}
							onChange={(e) => setBranchName(e.target.value)}
							className="col-span-3"
							placeholder="feature/new-feature"
							autoFocus
						/>
					</div>
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="base" className="text-right">
							From
						</Label>
						<div className="col-span-3 relative">
							<LuGitBranch className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
							<Input
								id="base"
								value={baseBranch}
								onChange={(e) => setBaseBranch(e.target.value)}
								className="pl-9"
								placeholder="main"
							/>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							type="button"
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							disabled={createBranchMutation.isPending || !branchName.trim()}
						>
							{createBranchMutation.isPending ? "Creating..." : "Create branch"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
