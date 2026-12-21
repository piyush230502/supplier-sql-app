-- =============================================================================
-- CODA Supplier Master Interface Schema (4 Tables - Cleaned, No All-NULL Columns)
-- Source: Media_Prima_Berhad_BOSS_to_CODA_Complete_Integration_Specification.pdf
--         & 2 Sample for Master File Interface (Supplier Interface).xlsx
-- Note:
--   1. All columns that are completely NULL in the Excel sheet have been removed.
--   2. All 'Fixed' columns have hardcoded DEFAULT values so user/API does not
--      need to pass them during INSERT.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS CodamiddleDb;
USE CodamiddleDb;

-- Table 1: oas_linkelement (24 columns)
CREATE TABLE oas_linkelement (
    `linkcode` VARCHAR(12) NOT NULL DEFAULT 'IBS', -- Fixed
    `operation` INT NOT NULL DEFAULT 133, -- Fixed
    `status` INT NOT NULL DEFAULT 50, -- Fixed
    `seqno` INT NOT NULL AUTO_INCREMENT,
    `cmpcode` VARCHAR(20) NOT NULL,
    `code` VARCHAR(50) NOT NULL,
    `elmlevel` INT NOT NULL DEFAULT 3, -- Fixed
    `name` VARCHAR(255) NOT NULL,
    `sname` VARCHAR(20) NOT NULL,
    `cur` VARCHAR(10) DEFAULT NULL,
    `accounttype` INT NOT NULL DEFAULT 40, -- Fixed
    `statpay` INT NOT NULL DEFAULT 84, -- Fixed
    `matchable` INT NOT NULL DEFAULT 76, -- Fixed
    `summary` INT NOT NULL DEFAULT 96, -- Fixed
    `split` INT NOT NULL DEFAULT 49, -- Fixed
    `settle` VARCHAR(100) DEFAULT NULL,
    `paper` INT NOT NULL DEFAULT 76, -- Fixed
    `elec` INT NOT NULL DEFAULT 76, -- Fixed
    `subanal` INT NOT NULL DEFAULT 66, -- Fixed
    `keepturn` INT NOT NULL DEFAULT 76, -- Fixed
    `custsuppacc` INT NOT NULL DEFAULT 76, -- Fixed
    `enablepay` INT NOT NULL DEFAULT 1, -- Fixed
    `medcode` VARCHAR(20) NOT NULL DEFAULT 'CHQ', -- Fixed
    `transferred` INT NOT NULL DEFAULT 76, -- Fixed
    PRIMARY KEY (`linkcode`, `seqno`, `cmpcode`),
    KEY `idx_oas_linkelement_seqno` (`seqno`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=578233;

-- Table 2: oas_linkaddrlist (16 columns)
CREATE TABLE oas_linkaddrlist (
    `linkcode` VARCHAR(12) NOT NULL DEFAULT 'IBS', -- Fixed
    `seqno` INT NOT NULL AUTO_INCREMENT,
    `cmpcode` VARCHAR(20) NOT NULL,
    `elmcode` VARCHAR(50) DEFAULT NULL,
    `elmlevel` INT NOT NULL DEFAULT 3, -- Fixed
    `lstseqno` INT NOT NULL DEFAULT 1, -- Fixed
    `tag` INT NOT NULL DEFAULT 0, -- Fixed
    `defaddr` INT NOT NULL DEFAULT 1, -- Fixed
    `name` VARCHAR(255) NOT NULL,
    `add1` VARCHAR(255) NOT NULL,
    `add2` VARCHAR(255) NOT NULL,
    `add4` VARCHAR(100) DEFAULT NULL,
    `add6` VARCHAR(100) DEFAULT NULL,
    `postcode` VARCHAR(20) NOT NULL,
    `country` VARCHAR(10) NOT NULL,
    `transferred` INT NOT NULL DEFAULT 76, -- Fixed
    PRIMARY KEY (`linkcode`, `seqno`, `cmpcode`, `lstseqno`),
    KEY `idx_oas_linkaddrlist_seqno` (`seqno`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=578233;

-- Table 3: oas_linkgrplist (8 columns)
CREATE TABLE oas_linkgrplist (
    `linkcode` VARCHAR(12) NOT NULL DEFAULT 'IBS', -- Fixed
    `seqno` INT NOT NULL AUTO_INCREMENT,
    `cmpcode` VARCHAR(20) NOT NULL,
    `elmcode` VARCHAR(50) DEFAULT NULL,
    `elmlevel` INT NOT NULL DEFAULT 3, -- Fixed
    `lstseqno` INT NOT NULL DEFAULT 1, -- Fixed
    `grpcode` VARCHAR(20) DEFAULT NULL,
    `transferred` INT NOT NULL DEFAULT 76, -- Fixed
    PRIMARY KEY (`linkcode`, `seqno`, `cmpcode`, `lstseqno`),
    KEY `idx_oas_linkgrplist_seqno` (`seqno`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=578233;

-- Table 4: oas_linkmedialist (8 columns)
CREATE TABLE oas_linkmedialist (
    `linkcode` VARCHAR(12) NOT NULL DEFAULT 'IBS', -- Fixed
    `seqno` INT NOT NULL AUTO_INCREMENT,
    `cmpcode` VARCHAR(20) NOT NULL,
    `elmcode` VARCHAR(50) DEFAULT NULL,
    `elmlevel` INT NOT NULL DEFAULT 3, -- Fixed
    `lstseqno` INT NOT NULL DEFAULT 1, -- Fixed: 1 or 2 (2 rows per company)
    `medcode` VARCHAR(20) NOT NULL, -- BOSS / Fixed: 'TT' (row 1), 'BD' (row 2)
    `transferred` INT NOT NULL DEFAULT 76, -- Fixed
    PRIMARY KEY (`linkcode`, `seqno`, `cmpcode`, `lstseqno`),
    KEY `idx_oas_linkmedialist_seqno` (`seqno`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=578233;
