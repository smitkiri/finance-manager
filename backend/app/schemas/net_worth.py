from datetime import datetime
from typing import Literal, Self

from pydantic import BaseModel, model_validator

AssetCategory = Literal["cash", "investments", "retirement"]


class AccountOut(BaseModel):
    id: str
    userId: str | None = None
    householdId: str
    name: str
    type: str
    assetCategory: AssetCategory | None = None
    createdAt: datetime | None = None
    updatedAt: datetime | None = None

    @classmethod
    def from_orm_model(cls, a) -> AccountOut:
        return cls(
            id=a.id,
            userId=a.created_by_user_id,
            householdId=a.household_id,
            name=a.name,
            type=a.type,
            assetCategory=a.asset_category,
            createdAt=a.created_at,
            updatedAt=a.updated_at,
        )


class AccountCategoryRequest(BaseModel):
    type: str
    assetCategory: AssetCategory | None = None

    @model_validator(mode="after")
    def validate_asset_category(self) -> Self:
        if self.type != "asset" and self.assetCategory is not None:
            raise ValueError("Only asset accounts can have an asset category")
        return self


class AccountCreateRequest(AccountCategoryRequest):
    id: str
    userId: str | None = None
    name: str
    type: str


class AccountUpdateRequest(AccountCategoryRequest):
    name: str
    type: str


class AccountBalanceOut(BaseModel):
    id: str
    accountId: str
    balance: float
    date: str
    note: str | None = None
    createdAt: datetime | None = None

    @classmethod
    def from_orm_model(cls, b) -> AccountBalanceOut:
        return cls(
            id=b.id,
            accountId=b.account_id,
            balance=float(b.balance),
            date=str(b.date),
            note=b.note,
            createdAt=b.created_at,
        )


class BalanceCreateRequest(BaseModel):
    id: str
    balance: float
    date: str
    note: str | None = None


class NetWorthSummary(BaseModel):
    totalAssets: float
    totalLiabilities: float
    netWorth: float


class NetWorthHistoryPoint(BaseModel):
    date: str
    totalAssets: float
    totalLiabilities: float
    netWorth: float
