// so here i'm creating a command to add data to a budget
// Encapsulate all data needed to add a note

export class AddNoteToBudgetCommand {
    budgetId: string;
    noteContent: string;
    userId: string;
    orgId: string;
    timestamp: Date;

    constructor(budgetId: string, noteContent:string, userId:string, orgId:string){
        this.budgetId = budgetId;
        this.noteContent = noteContent;
        this.userId= userId;
        this.orgId = orgId;
        this.timestamp = new Date();
    }
}