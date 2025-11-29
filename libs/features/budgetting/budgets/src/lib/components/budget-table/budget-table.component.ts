import { Component, EventEmitter, Input, Output, ViewChild, effect, signal } from '@angular/core';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';
;

import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';

import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
})

export class BudgetTableComponent {
  // convert @Input to signal-based input
  budgets = Input.required<{overview: BudgetRecord[], budgets: any[]}>();
  canPromote = Input(false);

  @Output() doPromote: EventEmitter<void> = new EventEmitter();
  datasource = new MatTableDataSource();

  displayColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('sort', {static: true}) sort: MatSort;

  overviewBudgets = signal<BudgetRecord[]>([]);

  constructor(
    private _router$$: Router,
    private _dialog: MatDialog,
  ){
    // use effect to react to input changes
    effect (() => {
      const budgetsData = this.budgets();
      this.overviewBudgets.set(budgetsData.overview);
      this.datasource.data = budgetsData.budgets;
    });
  }

  ngOnInit(): void
 {
  // Data updates happens automatically through effect
 }

 access(requested: any) {
  switch (requested) {
    case 'view':
    case 'clone':
      return true;
    case 'edit':
      return true
  }
  return false;
 }

 ngAfterViewInit(): void {
  this.datasource.paginator = this.paginator;
  this.datasource.sort = this.sort;

 }

 filterAccountRecords(event:Event) {
  const filterValue = (event.target as HTMLInputElement).value;
  this.datasource.filter = filterValue.trim().toLowerCase();

  if(this.datasource.paginator) {
    this.datasource.paginator.firstPage();
  }
 }

 promote() {
  if(this.canPromote())
     this.doPromote.emit();
 }

//  open share screen to configure budget access
openShareBudgetDialog(parent: Budget | false): void {
  this._dialog.open(ShareBudgetModalComponent, {
    panelClass: 'no-pad-dialog',
    width: '600px',
    data: parent !=null ? parent : false
  });
}

// open clone screen to configure and reconfigure budget
openCloseBudgetDialog(parent: Budget | false): void {
  this._dialog.open(ShareBudgetModalComponent, {
    height:'fit-content',
    width: '600px',
    data: parent !=null ? parent : false
  });
}

// open budget dialog
openChildBudgetDialog(parent: Budget): void {
  let children: any = this.overviewBudgets().find((budget) => this.budgets.budget.id === parent.id)?.children
  children = children?.map((child) => child.budget);
  this._dialog.open(ChildBudgetsModalComponent, {
    height: 'fit-content',
    minWidth: '600px',
    data: {parent: parent, budgets: children}
  });
}

gotoDetail(budgetId: string, action:string) {
  this._router$$.navigate(['budgets', budgetId, action]).then(() => this._dialog.closeAll());
}

deleteBudget(budget: Budget) {
  // delete Logic
}

translateStatus(status: number) {
  switch(status) {
    case 1:
      return 'BUDGET.STATUS.ACTIVE';
      case 0:
        return 'BUDGET,STATUS.DESIGN';
        case 9:
          return 'BUDGET,STATUS.NO-USE';
          case-1:
          return 'BUDGET.STATUS.DELETED';
          default:
            return '';
  }
}

}
