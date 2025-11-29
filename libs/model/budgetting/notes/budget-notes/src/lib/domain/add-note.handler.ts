import {FunctionHandler, FunctionContext} from '@ngfi/functions'
import { AddNoteToBudgetCommand } from './add-note.command'
import {HandlerTools} from '@iote/cqrs'


// now here i receive the command i created then validate and then save to be 
// but first it has to folllow an interface


// User Action (Frontend)     
// Command Created (with user data)
// handler Receives Command
// Handler Validates Command
// handler uses repository from  handler tools to save to db
// Result is returned

// Command Handler, All interfaces shld  implement this interface
export interface ICommandHandler<TCommand> {
    execute (command: TCommand, context: FunctionContext, tools:HandlerTools): Promise<void>;
}



//*
// * Result object for AddNoteBudget

export interface AddNoteToBudgetResult {
    success: boolean;
    noteId?: string;
    message?: string;
    error?: string;
}

/**
 * Handler for AddNoteToBudgetCommand
 * Responsibilities
 * 1. Validate the command data
 * 2. Create the note Object
 * 3. Save to database using repository.
 * 4. Return success/error reult
 */

export class AddNoteToBudgetHandler
extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
 {
    /*
    Execute command to add a note to a budget
    */ 
   public async execute (
    command: AddNoteToBudgetCommand,
    context: FunctionContext,
    tools: HandlerTools
   ): Promise<AddNoteToBudgetResult> {
    tools.Logger.log(() => `[AddNoteToBudgetHandler] Adding note to budget: ${command.budgetId}`);

    try {
        // Step 1: Validate the command
        const validationError = this.validateCommand(command);
        if(validationError) {
            tools.Logger.error(() => `[AddingToBudgetHandler] validation Failed:${validationError}`);
            return {
                success: false,
                error: validationError
            }
        };

        // step 2: Get the repository for budget notes
        const notesRepository = tools.getRepository(`orgs/${command.orgId}/budgets/${command.budgetId}/notes`);

        // step 3:create the note object
        const note = {
            id: this.generateNoteId(),
            budgetId: command.budgetId,
            content: command.noteContent,
            createdBy: command.userId, 
            createdAt: command.timestamp ,
            updatedAt: command.timestamp,   
        };

        // step 4: save the notes to the database
        await notesRepository.create(note);

        tools.Logger.log(() => `[AddNoteToBudgetHandler] uccessfuly added note:${note.id}`);

        // step 5: Return success result
        return {
            success: true,
            noteId: note.id,
            message: 'Note added successfully'
        };

    } catch(error: any) {
        tools.Logger.error(() => `[AddNoteToBudgetHandler] Error adding note:${error.message}`);
        return {
            success: false,
            error: error.message || 'Failed to add note'
        };
    }
}

/*
  *Validate the command data 
  *@return Error message if invalid, null if valid
*/ 
private validateCommand(command:AddNoteToBudgetCommand): string | null {
    if(!command.budgetId || command.budgetId.trim() === '') {
        return 'Budget ID is required'
    }
    if(!command.noteContent || command.noteContent.trim() === '') {
        return 'Note Content Cannot be empty'
    }
    if(!command.userId || command.userId.trim() === '') {
        return 'User ID is required'
    }
    if(!command.orgId || command.orgId.trim() === '') {
        return 'Organization ID is required'
    }
    if(command.noteContent.length > 5000) {
        return 'Note content exceeds maximum length of 5000 characters'
    }
    return null;
}

/*
   *Generate a unique id for the note

*/ 

private generateNoteId(): string {
    return `note_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}
}
