from enum import Enum

class Role(str, Enum):
    ADMIN = "admin"
    WORKER = "worker"

class CartType(str, Enum):
    GLASS_3W = "Glass – Three Wheel"
    STEEL_3W = "Steel – Three Wheel"
    GLASS_4W = "Glass – Four Wheel"
    STEEL_4W = "Steel – Four Wheel"
    WOT_3W = "WOT – Three Wheel"
    WT_3W = "WT – Three Wheel"
    WOT_4W = "WOT – Four Wheel"
    WT_4W = "WT – Four Wheel"
    WB_4W = "WB – Four Wheel"

class CartStatus(str, Enum):
    ACTIVE = "Active"
    INACTIVE = "Inactive"
    UNIDENTIFIED = "Unidentified"
