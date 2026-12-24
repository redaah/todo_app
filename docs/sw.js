"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/sql.js/dist/sql-wasm-browser.js
  var require_sql_wasm_browser = __commonJS({
    "node_modules/sql.js/dist/sql-wasm-browser.js"(exports, module) {
      var initSqlJsPromise = void 0;
      var initSqlJs2 = function(moduleConfig) {
        if (initSqlJsPromise) {
          return initSqlJsPromise;
        }
        initSqlJsPromise = new Promise(function(resolveModule, reject) {
          var Module = typeof moduleConfig !== "undefined" ? moduleConfig : {};
          var originalOnAbortFunction = Module["onAbort"];
          Module["onAbort"] = function(errorThatCausedAbort) {
            reject(new Error(errorThatCausedAbort));
            if (originalOnAbortFunction) {
              originalOnAbortFunction(errorThatCausedAbort);
            }
          };
          Module["postRun"] = Module["postRun"] || [];
          Module["postRun"].push(function() {
            resolveModule(Module);
          });
          module = void 0;
          var k;
          k ||= typeof Module !== "undefined" ? Module : {};
          var aa = !!globalThis.window, ba = !!globalThis.WorkerGlobalScope, da = {
            SQLITE_ABORT: 4,
            SQLITE_ABORT_ROLLBACK: 516,
            SQLITE_ACCESS_EXISTS: 0,
            SQLITE_ACCESS_READ: 2,
            SQLITE_ACCESS_READWRITE: 1,
            SQLITE_ALTER_TABLE: 26,
            SQLITE_ANALYZE: 28,
            SQLITE_ANY: 5,
            SQLITE_ATTACH: 24,
            SQLITE_AUTH: 23,
            SQLITE_AUTH_USER: 279,
            SQLITE_BLOB: 4,
            SQLITE_BUSY: 5,
            SQLITE_BUSY_RECOVERY: 261,
            SQLITE_BUSY_SNAPSHOT: 517,
            SQLITE_BUSY_TIMEOUT: 773,
            SQLITE_CANTOPEN: 14,
            SQLITE_CANTOPEN_CONVPATH: 1038,
            SQLITE_CANTOPEN_DIRTYWAL: 1294,
            SQLITE_CANTOPEN_FULLPATH: 782,
            SQLITE_CANTOPEN_ISDIR: 526,
            SQLITE_CANTOPEN_NOTEMPDIR: 270,
            SQLITE_CANTOPEN_SYMLINK: 1550,
            SQLITE_CARRAY_BLOB: 4,
            SQLITE_CARRAY_DOUBLE: 2,
            SQLITE_CARRAY_INT32: 0,
            SQLITE_CARRAY_INT64: 1,
            SQLITE_CARRAY_TEXT: 3,
            SQLITE_CHECKPOINT_FULL: 1,
            SQLITE_CHECKPOINT_NOOP: -1,
            SQLITE_CHECKPOINT_PASSIVE: 0,
            SQLITE_CHECKPOINT_RESTART: 2,
            SQLITE_CHECKPOINT_TRUNCATE: 3,
            SQLITE_CONFIG_COVERING_INDEX_SCAN: 20,
            SQLITE_CONFIG_GETMALLOC: 5,
            SQLITE_CONFIG_GETMUTEX: 11,
            SQLITE_CONFIG_GETPCACHE: 15,
            SQLITE_CONFIG_GETPCACHE2: 19,
            SQLITE_CONFIG_HEAP: 8,
            SQLITE_CONFIG_LOG: 16,
            SQLITE_CONFIG_LOOKASIDE: 13,
            SQLITE_CONFIG_MALLOC: 4,
            SQLITE_CONFIG_MEMDB_MAXSIZE: 29,
            SQLITE_CONFIG_MEMSTATUS: 9,
            SQLITE_CONFIG_MMAP_SIZE: 22,
            SQLITE_CONFIG_MULTITHREAD: 2,
            SQLITE_CONFIG_MUTEX: 10,
            SQLITE_CONFIG_PAGECACHE: 7,
            SQLITE_CONFIG_PCACHE: 14,
            SQLITE_CONFIG_PCACHE2: 18,
            SQLITE_CONFIG_PCACHE_HDRSZ: 24,
            SQLITE_CONFIG_PMASZ: 25,
            SQLITE_CONFIG_ROWID_IN_VIEW: 30,
            SQLITE_CONFIG_SCRATCH: 6,
            SQLITE_CONFIG_SERIALIZED: 3,
            SQLITE_CONFIG_SINGLETHREAD: 1,
            SQLITE_CONFIG_SMALL_MALLOC: 27,
            SQLITE_CONFIG_SORTERREF_SIZE: 28,
            SQLITE_CONFIG_SQLLOG: 21,
            SQLITE_CONFIG_STMTJRNL_SPILL: 26,
            SQLITE_CONFIG_URI: 17,
            SQLITE_CONFIG_WIN32_HEAPSIZE: 23,
            SQLITE_CONSTRAINT: 19,
            SQLITE_CONSTRAINT_CHECK: 275,
            SQLITE_CONSTRAINT_COMMITHOOK: 531,
            SQLITE_CONSTRAINT_DATATYPE: 3091,
            SQLITE_CONSTRAINT_FOREIGNKEY: 787,
            SQLITE_CONSTRAINT_FUNCTION: 1043,
            SQLITE_CONSTRAINT_NOTNULL: 1299,
            SQLITE_CONSTRAINT_PINNED: 2835,
            SQLITE_CONSTRAINT_PRIMARYKEY: 1555,
            SQLITE_CONSTRAINT_ROWID: 2579,
            SQLITE_CONSTRAINT_TRIGGER: 1811,
            SQLITE_CONSTRAINT_UNIQUE: 2067,
            SQLITE_CONSTRAINT_VTAB: 2323,
            SQLITE_COPY: 0,
            SQLITE_CORRUPT: 11,
            SQLITE_CORRUPT_INDEX: 779,
            SQLITE_CORRUPT_SEQUENCE: 523,
            SQLITE_CORRUPT_VTAB: 267,
            SQLITE_CREATE_INDEX: 1,
            SQLITE_CREATE_TABLE: 2,
            SQLITE_CREATE_TEMP_INDEX: 3,
            SQLITE_CREATE_TEMP_TABLE: 4,
            SQLITE_CREATE_TEMP_TRIGGER: 5,
            SQLITE_CREATE_TEMP_VIEW: 6,
            SQLITE_CREATE_TRIGGER: 7,
            SQLITE_CREATE_VIEW: 8,
            SQLITE_CREATE_VTABLE: 29,
            SQLITE_DBCONFIG_DEFENSIVE: 1010,
            SQLITE_DBCONFIG_DQS_DDL: 1014,
            SQLITE_DBCONFIG_DQS_DML: 1013,
            SQLITE_DBCONFIG_ENABLE_ATTACH_CREATE: 1020,
            SQLITE_DBCONFIG_ENABLE_ATTACH_WRITE: 1021,
            SQLITE_DBCONFIG_ENABLE_COMMENTS: 1022,
            SQLITE_DBCONFIG_ENABLE_FKEY: 1002,
            SQLITE_DBCONFIG_ENABLE_FTS3_TOKENIZER: 1004,
            SQLITE_DBCONFIG_ENABLE_LOAD_EXTENSION: 1005,
            SQLITE_DBCONFIG_ENABLE_QPSG: 1007,
            SQLITE_DBCONFIG_ENABLE_TRIGGER: 1003,
            SQLITE_DBCONFIG_ENABLE_VIEW: 1015,
            SQLITE_DBCONFIG_FP_DIGITS: 1023,
            SQLITE_DBCONFIG_LEGACY_ALTER_TABLE: 1012,
            SQLITE_DBCONFIG_LEGACY_FILE_FORMAT: 1016,
            SQLITE_DBCONFIG_LOOKASIDE: 1001,
            SQLITE_DBCONFIG_MAINDBNAME: 1e3,
            SQLITE_DBCONFIG_MAX: 1023,
            SQLITE_DBCONFIG_NO_CKPT_ON_CLOSE: 1006,
            SQLITE_DBCONFIG_RESET_DATABASE: 1009,
            SQLITE_DBCONFIG_REVERSE_SCANORDER: 1019,
            SQLITE_DBCONFIG_STMT_SCANSTATUS: 1018,
            SQLITE_DBCONFIG_TRIGGER_EQP: 1008,
            SQLITE_DBCONFIG_TRUSTED_SCHEMA: 1017,
            SQLITE_DBCONFIG_WRITABLE_SCHEMA: 1011,
            SQLITE_DBSTATUS_CACHE_HIT: 7,
            SQLITE_DBSTATUS_CACHE_MISS: 8,
            SQLITE_DBSTATUS_CACHE_SPILL: 12,
            SQLITE_DBSTATUS_CACHE_USED: 1,
            SQLITE_DBSTATUS_CACHE_USED_SHARED: 11,
            SQLITE_DBSTATUS_CACHE_WRITE: 9,
            SQLITE_DBSTATUS_DEFERRED_FKS: 10,
            SQLITE_DBSTATUS_LOOKASIDE_HIT: 4,
            SQLITE_DBSTATUS_LOOKASIDE_MISS_FULL: 6,
            SQLITE_DBSTATUS_LOOKASIDE_MISS_SIZE: 5,
            SQLITE_DBSTATUS_LOOKASIDE_USED: 0,
            SQLITE_DBSTATUS_MAX: 13,
            SQLITE_DBSTATUS_SCHEMA_USED: 2,
            SQLITE_DBSTATUS_STMT_USED: 3,
            SQLITE_DBSTATUS_TEMPBUF_SPILL: 13,
            SQLITE_DELETE: 9,
            SQLITE_DENY: 1,
            SQLITE_DESERIALIZE_FREEONCLOSE: 1,
            SQLITE_DESERIALIZE_READONLY: 4,
            SQLITE_DESERIALIZE_RESIZEABLE: 2,
            SQLITE_DETACH: 25,
            SQLITE_DETERMINISTIC: 2048,
            SQLITE_DIRECTONLY: 524288,
            SQLITE_DONE: 101,
            SQLITE_DROP_INDEX: 10,
            SQLITE_DROP_TABLE: 11,
            SQLITE_DROP_TEMP_INDEX: 12,
            SQLITE_DROP_TEMP_TABLE: 13,
            SQLITE_DROP_TEMP_TRIGGER: 14,
            SQLITE_DROP_TEMP_VIEW: 15,
            SQLITE_DROP_TRIGGER: 16,
            SQLITE_DROP_VIEW: 17,
            SQLITE_DROP_VTABLE: 30,
            SQLITE_EMPTY: 16,
            SQLITE_ERROR: 1,
            SQLITE_ERROR_KEY: 1281,
            SQLITE_ERROR_MISSING_COLLSEQ: 257,
            SQLITE_ERROR_RESERVESIZE: 1025,
            SQLITE_ERROR_RETRY: 513,
            SQLITE_ERROR_SNAPSHOT: 769,
            SQLITE_ERROR_UNABLE: 1537,
            SQLITE_FAIL: 3,
            SQLITE_FCNTL_BEGIN_ATOMIC_WRITE: 31,
            SQLITE_FCNTL_BLOCK_ON_CONNECT: 44,
            SQLITE_FCNTL_BUSYHANDLER: 15,
            SQLITE_FCNTL_CHUNK_SIZE: 6,
            SQLITE_FCNTL_CKPT_DONE: 37,
            SQLITE_FCNTL_CKPT_START: 39,
            SQLITE_FCNTL_CKSM_FILE: 41,
            SQLITE_FCNTL_COMMIT_ATOMIC_WRITE: 32,
            SQLITE_FCNTL_COMMIT_PHASETWO: 22,
            SQLITE_FCNTL_DATA_VERSION: 35,
            SQLITE_FCNTL_EXTERNAL_READER: 40,
            SQLITE_FCNTL_FILESTAT: 45,
            SQLITE_FCNTL_FILE_POINTER: 7,
            SQLITE_FCNTL_GET_LOCKPROXYFILE: 2,
            SQLITE_FCNTL_HAS_MOVED: 20,
            SQLITE_FCNTL_JOURNAL_POINTER: 28,
            SQLITE_FCNTL_LAST_ERRNO: 4,
            SQLITE_FCNTL_LOCKSTATE: 1,
            SQLITE_FCNTL_LOCK_TIMEOUT: 34,
            SQLITE_FCNTL_MMAP_SIZE: 18,
            SQLITE_FCNTL_NULL_IO: 43,
            SQLITE_FCNTL_OVERWRITE: 11,
            SQLITE_FCNTL_PDB: 30,
            SQLITE_FCNTL_PERSIST_WAL: 10,
            SQLITE_FCNTL_POWERSAFE_OVERWRITE: 13,
            SQLITE_FCNTL_PRAGMA: 14,
            SQLITE_FCNTL_RBU: 26,
            SQLITE_FCNTL_RESERVE_BYTES: 38,
            SQLITE_FCNTL_RESET_CACHE: 42,
            SQLITE_FCNTL_ROLLBACK_ATOMIC_WRITE: 33,
            SQLITE_FCNTL_SET_LOCKPROXYFILE: 3,
            SQLITE_FCNTL_SIZE_HINT: 5,
            SQLITE_FCNTL_SIZE_LIMIT: 36,
            SQLITE_FCNTL_SYNC: 21,
            SQLITE_FCNTL_SYNC_OMITTED: 8,
            SQLITE_FCNTL_TEMPFILENAME: 16,
            SQLITE_FCNTL_TRACE: 19,
            SQLITE_FCNTL_VFSNAME: 12,
            SQLITE_FCNTL_VFS_POINTER: 27,
            SQLITE_FCNTL_WAL_BLOCK: 24,
            SQLITE_FCNTL_WIN32_AV_RETRY: 9,
            SQLITE_FCNTL_WIN32_GET_HANDLE: 29,
            SQLITE_FCNTL_WIN32_SET_HANDLE: 23,
            SQLITE_FCNTL_ZIPVFS: 25,
            SQLITE_FINISH: 2,
            SQLITE_FLOAT: 2,
            SQLITE_FORMAT: 24,
            SQLITE_FULL: 13,
            SQLITE_FUNCTION: 31,
            SQLITE_GET_LOCKPROXYFILE: 2,
            SQLITE_IGNORE: 2,
            SQLITE_INDEX_CONSTRAINT_EQ: 2,
            SQLITE_INDEX_CONSTRAINT_FUNCTION: 150,
            SQLITE_INDEX_CONSTRAINT_GE: 32,
            SQLITE_INDEX_CONSTRAINT_GLOB: 66,
            SQLITE_INDEX_CONSTRAINT_GT: 4,
            SQLITE_INDEX_CONSTRAINT_IS: 72,
            SQLITE_INDEX_CONSTRAINT_ISNOT: 69,
            SQLITE_INDEX_CONSTRAINT_ISNOTNULL: 70,
            SQLITE_INDEX_CONSTRAINT_ISNULL: 71,
            SQLITE_INDEX_CONSTRAINT_LE: 8,
            SQLITE_INDEX_CONSTRAINT_LIKE: 65,
            SQLITE_INDEX_CONSTRAINT_LIMIT: 73,
            SQLITE_INDEX_CONSTRAINT_LT: 16,
            SQLITE_INDEX_CONSTRAINT_MATCH: 64,
            SQLITE_INDEX_CONSTRAINT_NE: 68,
            SQLITE_INDEX_CONSTRAINT_OFFSET: 74,
            SQLITE_INDEX_CONSTRAINT_REGEXP: 67,
            SQLITE_INDEX_SCAN_HEX: 2,
            SQLITE_INDEX_SCAN_UNIQUE: 1,
            SQLITE_INNOCUOUS: 2097152,
            SQLITE_INSERT: 18,
            SQLITE_INTEGER: 1,
            SQLITE_INTERNAL: 2,
            SQLITE_INTERRUPT: 9,
            SQLITE_IOCAP_ATOMIC: 1,
            SQLITE_IOCAP_ATOMIC16K: 64,
            SQLITE_IOCAP_ATOMIC1K: 4,
            SQLITE_IOCAP_ATOMIC2K: 8,
            SQLITE_IOCAP_ATOMIC32K: 128,
            SQLITE_IOCAP_ATOMIC4K: 16,
            SQLITE_IOCAP_ATOMIC512: 2,
            SQLITE_IOCAP_ATOMIC64K: 256,
            SQLITE_IOCAP_ATOMIC8K: 32,
            SQLITE_IOCAP_BATCH_ATOMIC: 16384,
            SQLITE_IOCAP_IMMUTABLE: 8192,
            SQLITE_IOCAP_POWERSAFE_OVERWRITE: 4096,
            SQLITE_IOCAP_SAFE_APPEND: 512,
            SQLITE_IOCAP_SEQUENTIAL: 1024,
            SQLITE_IOCAP_SUBPAGE_READ: 32768,
            SQLITE_IOCAP_UNDELETABLE_WHEN_OPEN: 2048,
            SQLITE_IOERR: 10,
            SQLITE_IOERR_ACCESS: 3338,
            SQLITE_IOERR_AUTH: 7178,
            SQLITE_IOERR_BADKEY: 8970,
            SQLITE_IOERR_BEGIN_ATOMIC: 7434,
            SQLITE_IOERR_BLOCKED: 2826,
            SQLITE_IOERR_CHECKRESERVEDLOCK: 3594,
            SQLITE_IOERR_CLOSE: 4106,
            SQLITE_IOERR_CODEC: 9226,
            SQLITE_IOERR_COMMIT_ATOMIC: 7690,
            SQLITE_IOERR_CONVPATH: 6666,
            SQLITE_IOERR_CORRUPTFS: 8458,
            SQLITE_IOERR_DATA: 8202,
            SQLITE_IOERR_DELETE: 2570,
            SQLITE_IOERR_DELETE_NOENT: 5898,
            SQLITE_IOERR_DIR_CLOSE: 4362,
            SQLITE_IOERR_DIR_FSYNC: 1290,
            SQLITE_IOERR_FSTAT: 1802,
            SQLITE_IOERR_FSYNC: 1034,
            SQLITE_IOERR_GETTEMPPATH: 6410,
            SQLITE_IOERR_IN_PAGE: 8714,
            SQLITE_IOERR_LOCK: 3850,
            SQLITE_IOERR_MMAP: 6154,
            SQLITE_IOERR_NOMEM: 3082,
            SQLITE_IOERR_RDLOCK: 2314,
            SQLITE_IOERR_READ: 266,
            SQLITE_IOERR_ROLLBACK_ATOMIC: 7946,
            SQLITE_IOERR_SEEK: 5642,
            SQLITE_IOERR_SHMLOCK: 5130,
            SQLITE_IOERR_SHMMAP: 5386,
            SQLITE_IOERR_SHMOPEN: 4618,
            SQLITE_IOERR_SHMSIZE: 4874,
            SQLITE_IOERR_SHORT_READ: 522,
            SQLITE_IOERR_TRUNCATE: 1546,
            SQLITE_IOERR_UNLOCK: 2058,
            SQLITE_IOERR_VNODE: 6922,
            SQLITE_IOERR_WRITE: 778,
            SQLITE_LAST_ERRNO: 4,
            SQLITE_LIMIT_ATTACHED: 7,
            SQLITE_LIMIT_COLUMN: 2,
            SQLITE_LIMIT_COMPOUND_SELECT: 4,
            SQLITE_LIMIT_EXPR_DEPTH: 3,
            SQLITE_LIMIT_FUNCTION_ARG: 6,
            SQLITE_LIMIT_LENGTH: 0,
            SQLITE_LIMIT_LIKE_PATTERN_LENGTH: 8,
            SQLITE_LIMIT_PARSER_DEPTH: 12,
            SQLITE_LIMIT_SCHEMA: 13,
            SQLITE_LIMIT_SQL_LENGTH: 1,
            SQLITE_LIMIT_TRIGGER_DEPTH: 10,
            SQLITE_LIMIT_TRIGGER_STEPS: 14,
            SQLITE_LIMIT_VARIABLE_NUMBER: 9,
            SQLITE_LIMIT_VDBE_OP: 5,
            SQLITE_LIMIT_WORKER_THREADS: 11,
            SQLITE_LOCKED: 6,
            SQLITE_LOCKED_SHAREDCACHE: 262,
            SQLITE_LOCKED_VTAB: 518,
            SQLITE_LOCK_EXCLUSIVE: 4,
            SQLITE_LOCK_NONE: 0,
            SQLITE_LOCK_PENDING: 3,
            SQLITE_LOCK_RESERVED: 2,
            SQLITE_LOCK_SHARED: 1,
            SQLITE_MISMATCH: 20,
            SQLITE_MISUSE: 21,
            SQLITE_MUTEX_FAST: 0,
            SQLITE_MUTEX_RECURSIVE: 1,
            SQLITE_MUTEX_STATIC_APP1: 8,
            SQLITE_MUTEX_STATIC_APP2: 9,
            SQLITE_MUTEX_STATIC_APP3: 10,
            SQLITE_MUTEX_STATIC_LRU: 6,
            SQLITE_MUTEX_STATIC_LRU2: 7,
            SQLITE_MUTEX_STATIC_MAIN: 2,
            SQLITE_MUTEX_STATIC_MASTER: 2,
            SQLITE_MUTEX_STATIC_MEM: 3,
            SQLITE_MUTEX_STATIC_MEM2: 4,
            SQLITE_MUTEX_STATIC_OPEN: 4,
            SQLITE_MUTEX_STATIC_PMEM: 7,
            SQLITE_MUTEX_STATIC_PRNG: 5,
            SQLITE_MUTEX_STATIC_VFS1: 11,
            SQLITE_MUTEX_STATIC_VFS2: 12,
            SQLITE_MUTEX_STATIC_VFS3: 13,
            SQLITE_NOLFS: 22,
            SQLITE_NOMEM: 7,
            SQLITE_NOTADB: 26,
            SQLITE_NOTFOUND: 12,
            SQLITE_NOTICE: 27,
            SQLITE_NOTICE_RBU: 795,
            SQLITE_NOTICE_RECOVER_ROLLBACK: 539,
            SQLITE_NOTICE_RECOVER_WAL: 283,
            SQLITE_NULL: 5,
            SQLITE_OK: 0,
            SQLITE_OK_LOAD_PERMANENTLY: 256,
            SQLITE_OK_SYMLINK: 512,
            SQLITE_OPEN_AUTOPROXY: 32,
            SQLITE_OPEN_CREATE: 4,
            SQLITE_OPEN_DELETEONCLOSE: 8,
            SQLITE_OPEN_EXCLUSIVE: 16,
            SQLITE_OPEN_EXRESCODE: 33554432,
            SQLITE_OPEN_FULLMUTEX: 65536,
            SQLITE_OPEN_MAIN_DB: 256,
            SQLITE_OPEN_MAIN_JOURNAL: 2048,
            SQLITE_OPEN_MASTER_JOURNAL: 16384,
            SQLITE_OPEN_MEMORY: 128,
            SQLITE_OPEN_NOFOLLOW: 16777216,
            SQLITE_OPEN_NOMUTEX: 32768,
            SQLITE_OPEN_PRIVATECACHE: 262144,
            SQLITE_OPEN_READONLY: 1,
            SQLITE_OPEN_READWRITE: 2,
            SQLITE_OPEN_SHAREDCACHE: 131072,
            SQLITE_OPEN_SUBJOURNAL: 8192,
            SQLITE_OPEN_SUPER_JOURNAL: 16384,
            SQLITE_OPEN_TEMP_DB: 512,
            SQLITE_OPEN_TEMP_JOURNAL: 4096,
            SQLITE_OPEN_TRANSIENT_DB: 1024,
            SQLITE_OPEN_URI: 64,
            SQLITE_OPEN_WAL: 524288,
            SQLITE_PERM: 3,
            SQLITE_PRAGMA: 19,
            SQLITE_PREPARE_DONT_LOG: 16,
            SQLITE_PREPARE_FROM_DDL: 32,
            SQLITE_PREPARE_NORMALIZE: 2,
            SQLITE_PREPARE_NO_VTAB: 4,
            SQLITE_PREPARE_PERSISTENT: 1,
            SQLITE_PROTOCOL: 15,
            SQLITE_RANGE: 25,
            SQLITE_READ: 20,
            SQLITE_READONLY: 8,
            SQLITE_READONLY_CANTINIT: 1288,
            SQLITE_READONLY_CANTLOCK: 520,
            SQLITE_READONLY_DBMOVED: 1032,
            SQLITE_READONLY_DIRECTORY: 1544,
            SQLITE_READONLY_RECOVERY: 264,
            SQLITE_READONLY_ROLLBACK: 776,
            SQLITE_RECURSIVE: 33,
            SQLITE_REINDEX: 27,
            SQLITE_REPLACE: 5,
            SQLITE_RESULT_SUBTYPE: 16777216,
            SQLITE_ROLLBACK: 1,
            SQLITE_ROW: 100,
            SQLITE_SAVEPOINT: 32,
            SQLITE_SCANSTAT_COMPLEX: 1,
            SQLITE_SCANSTAT_EST: 2,
            SQLITE_SCANSTAT_EXPLAIN: 4,
            SQLITE_SCANSTAT_NAME: 3,
            SQLITE_SCANSTAT_NCYCLE: 7,
            SQLITE_SCANSTAT_NLOOP: 0,
            SQLITE_SCANSTAT_NVISIT: 1,
            SQLITE_SCANSTAT_PARENTID: 6,
            SQLITE_SCANSTAT_SELECTID: 5,
            SQLITE_SCHEMA: 17,
            SQLITE_SELECT: 21,
            SQLITE_SELFORDER1: 33554432,
            SQLITE_SERIALIZE_NOCOPY: 1,
            SQLITE_SETLK_BLOCK_ON_CONNECT: 1,
            SQLITE_SET_LOCKPROXYFILE: 3,
            SQLITE_SHM_EXCLUSIVE: 8,
            SQLITE_SHM_LOCK: 2,
            SQLITE_SHM_NLOCK: 8,
            SQLITE_SHM_SHARED: 4,
            SQLITE_SHM_UNLOCK: 1,
            SQLITE_STATUS_MALLOC_COUNT: 9,
            SQLITE_STATUS_MALLOC_SIZE: 5,
            SQLITE_STATUS_MEMORY_USED: 0,
            SQLITE_STATUS_PAGECACHE_OVERFLOW: 2,
            SQLITE_STATUS_PAGECACHE_SIZE: 7,
            SQLITE_STATUS_PAGECACHE_USED: 1,
            SQLITE_STATUS_PARSER_STACK: 6,
            SQLITE_STATUS_SCRATCH_OVERFLOW: 4,
            SQLITE_STATUS_SCRATCH_SIZE: 8,
            SQLITE_STATUS_SCRATCH_USED: 3,
            SQLITE_STMTSTATUS_AUTOINDEX: 3,
            SQLITE_STMTSTATUS_FILTER_HIT: 8,
            SQLITE_STMTSTATUS_FILTER_MISS: 7,
            SQLITE_STMTSTATUS_FULLSCAN_STEP: 1,
            SQLITE_STMTSTATUS_MEMUSED: 99,
            SQLITE_STMTSTATUS_REPREPARE: 5,
            SQLITE_STMTSTATUS_RUN: 6,
            SQLITE_STMTSTATUS_SORT: 2,
            SQLITE_STMTSTATUS_VM_STEP: 4,
            SQLITE_SUBTYPE: 1048576,
            SQLITE_SYNC_DATAONLY: 16,
            SQLITE_SYNC_FULL: 3,
            SQLITE_SYNC_NORMAL: 2,
            SQLITE_TESTCTRL_ALWAYS: 13,
            SQLITE_TESTCTRL_ASSERT: 12,
            SQLITE_TESTCTRL_ATOF: 34,
            SQLITE_TESTCTRL_BENIGN_MALLOC_HOOKS: 10,
            SQLITE_TESTCTRL_BITVEC_TEST: 8,
            SQLITE_TESTCTRL_BYTEORDER: 22,
            SQLITE_TESTCTRL_EXPLAIN_STMT: 19,
            SQLITE_TESTCTRL_EXTRA_SCHEMA_CHECKS: 29,
            SQLITE_TESTCTRL_FAULT_INSTALL: 9,
            SQLITE_TESTCTRL_FIRST: 5,
            SQLITE_TESTCTRL_FK_NO_ACTION: 7,
            SQLITE_TESTCTRL_GETOPT: 16,
            SQLITE_TESTCTRL_IMPOSTER: 25,
            SQLITE_TESTCTRL_INTERNAL_FUNCTIONS: 17,
            SQLITE_TESTCTRL_ISINIT: 23,
            SQLITE_TESTCTRL_ISKEYWORD: 16,
            SQLITE_TESTCTRL_JSON_SELFCHECK: 14,
            SQLITE_TESTCTRL_LAST: 34,
            SQLITE_TESTCTRL_LOCALTIME_FAULT: 18,
            SQLITE_TESTCTRL_LOGEST: 33,
            SQLITE_TESTCTRL_NEVER_CORRUPT: 20,
            SQLITE_TESTCTRL_ONCE_RESET_THRESHOLD: 19,
            SQLITE_TESTCTRL_OPTIMIZATIONS: 15,
            SQLITE_TESTCTRL_PARSER_COVERAGE: 26,
            SQLITE_TESTCTRL_PENDING_BYTE: 11,
            SQLITE_TESTCTRL_PRNG_RESET: 7,
            SQLITE_TESTCTRL_PRNG_RESTORE: 6,
            SQLITE_TESTCTRL_PRNG_SAVE: 5,
            SQLITE_TESTCTRL_PRNG_SEED: 28,
            SQLITE_TESTCTRL_RESERVE: 14,
            SQLITE_TESTCTRL_RESULT_INTREAL: 27,
            SQLITE_TESTCTRL_SCRATCHMALLOC: 17,
            SQLITE_TESTCTRL_SEEK_COUNT: 30,
            SQLITE_TESTCTRL_SORTER_MMAP: 24,
            SQLITE_TESTCTRL_TRACEFLAGS: 31,
            SQLITE_TESTCTRL_TUNE: 32,
            SQLITE_TESTCTRL_USELONGDOUBLE: 34,
            SQLITE_TESTCTRL_VDBE_COVERAGE: 21,
            SQLITE_TEXT: 3,
            SQLITE_TOOBIG: 18,
            SQLITE_TRACE_CLOSE: 8,
            SQLITE_TRACE_PROFILE: 2,
            SQLITE_TRACE_ROW: 4,
            SQLITE_TRACE_STMT: 1,
            SQLITE_TRANSACTION: 22,
            SQLITE_TXN_NONE: 0,
            SQLITE_TXN_READ: 1,
            SQLITE_TXN_WRITE: 2,
            SQLITE_UPDATE: 23,
            SQLITE_UTF16: 4,
            SQLITE_UTF16BE: 3,
            SQLITE_UTF16LE: 2,
            SQLITE_UTF16_ALIGNED: 8,
            SQLITE_UTF8: 1,
            SQLITE_UTF8_ZT: 16,
            SQLITE_VERSION_NUMBER: 3054001,
            SQLITE_VTAB_CONSTRAINT_SUPPORT: 1,
            SQLITE_VTAB_DIRECTONLY: 3,
            SQLITE_VTAB_INNOCUOUS: 2,
            SQLITE_VTAB_USES_ALL_SCHEMAS: 4,
            SQLITE_WARNING: 28,
            SQLITE_WARNING_AUTOINDEX: 284,
            SQLITE_WIN32_DATA_DIRECTORY_TYPE: 1,
            SQLITE_WIN32_TEMP_DIRECTORY_TYPE: 2,
            SQLITE_XFER: 1
          }, ea = "SQLITE_ABORT SQLITE_ABORT_ROLLBACK SQLITE_AUTH SQLITE_AUTH_USER SQLITE_BUSY SQLITE_BUSY_RECOVERY SQLITE_BUSY_SNAPSHOT SQLITE_BUSY_TIMEOUT SQLITE_CANTOPEN SQLITE_CANTOPEN_CONVPATH SQLITE_CANTOPEN_DIRTYWAL SQLITE_CANTOPEN_FULLPATH SQLITE_CANTOPEN_ISDIR SQLITE_CANTOPEN_NOTEMPDIR SQLITE_CANTOPEN_SYMLINK SQLITE_CONSTRAINT SQLITE_CONSTRAINT_CHECK SQLITE_CONSTRAINT_COMMITHOOK SQLITE_CONSTRAINT_DATATYPE SQLITE_CONSTRAINT_FOREIGNKEY SQLITE_CONSTRAINT_FUNCTION SQLITE_CONSTRAINT_NOTNULL SQLITE_CONSTRAINT_PINNED SQLITE_CONSTRAINT_PRIMARYKEY SQLITE_CONSTRAINT_ROWID SQLITE_CONSTRAINT_TRIGGER SQLITE_CONSTRAINT_UNIQUE SQLITE_CONSTRAINT_VTAB SQLITE_CORRUPT SQLITE_CORRUPT_INDEX SQLITE_CORRUPT_SEQUENCE SQLITE_CORRUPT_VTAB SQLITE_DONE SQLITE_EMPTY SQLITE_ERROR SQLITE_ERROR_KEY SQLITE_ERROR_MISSING_COLLSEQ SQLITE_ERROR_RESERVESIZE SQLITE_ERROR_RETRY SQLITE_ERROR_SNAPSHOT SQLITE_ERROR_UNABLE SQLITE_FORMAT SQLITE_FULL SQLITE_INTERNAL SQLITE_INTERRUPT SQLITE_IOERR SQLITE_IOERR_ACCESS SQLITE_IOERR_AUTH SQLITE_IOERR_BADKEY SQLITE_IOERR_BEGIN_ATOMIC SQLITE_IOERR_BLOCKED SQLITE_IOERR_CHECKRESERVEDLOCK SQLITE_IOERR_CLOSE SQLITE_IOERR_CODEC SQLITE_IOERR_COMMIT_ATOMIC SQLITE_IOERR_CONVPATH SQLITE_IOERR_CORRUPTFS SQLITE_IOERR_DATA SQLITE_IOERR_DELETE SQLITE_IOERR_DELETE_NOENT SQLITE_IOERR_DIR_CLOSE SQLITE_IOERR_DIR_FSYNC SQLITE_IOERR_FSTAT SQLITE_IOERR_FSYNC SQLITE_IOERR_GETTEMPPATH SQLITE_IOERR_IN_PAGE SQLITE_IOERR_LOCK SQLITE_IOERR_MMAP SQLITE_IOERR_NOMEM SQLITE_IOERR_RDLOCK SQLITE_IOERR_READ SQLITE_IOERR_ROLLBACK_ATOMIC SQLITE_IOERR_SEEK SQLITE_IOERR_SHMLOCK SQLITE_IOERR_SHMMAP SQLITE_IOERR_SHMOPEN SQLITE_IOERR_SHMSIZE SQLITE_IOERR_SHORT_READ SQLITE_IOERR_TRUNCATE SQLITE_IOERR_UNLOCK SQLITE_IOERR_VNODE SQLITE_IOERR_WRITE SQLITE_LOCKED SQLITE_LOCKED_SHAREDCACHE SQLITE_LOCKED_VTAB SQLITE_MISMATCH SQLITE_MISUSE SQLITE_NOLFS SQLITE_NOMEM SQLITE_NOTADB SQLITE_NOTFOUND SQLITE_NOTICE SQLITE_NOTICE_RBU SQLITE_NOTICE_RECOVER_ROLLBACK SQLITE_NOTICE_RECOVER_WAL SQLITE_PERM SQLITE_PROTOCOL SQLITE_RANGE SQLITE_READONLY SQLITE_READONLY_CANTINIT SQLITE_READONLY_CANTLOCK SQLITE_READONLY_DBMOVED SQLITE_READONLY_DIRECTORY SQLITE_READONLY_RECOVERY SQLITE_READONLY_ROLLBACK SQLITE_ROW SQLITE_SCHEMA SQLITE_TOOBIG SQLITE_WARNING SQLITE_WARNING_AUTOINDEX".split(" ");
          k.onRuntimeInitialized = function() {
            function a(e, h) {
              nb(e, h instanceof Error ? h.message : String(h), -1);
            }
            function b(e, h) {
              switch (typeof h) {
                case "boolean":
                  lc(e, h ? 1 : 0);
                  break;
                case "number":
                  mc(e, h);
                  break;
                case "string":
                  nc(e, h, l(h), -1);
                  break;
                case "object":
                  if (h === null) ob(e);
                  else if (h.length != null) {
                    var p = fa(h.length);
                    v.set(h, p);
                    oc(e, p, h.length, -1);
                    ha(p);
                  } else nb(e, "Wrong API use : tried to return a value of an unknown type (" + h + ").", -1);
                  break;
                default:
                  ob(e);
              }
            }
            function d(e, h) {
              for (var p = [], r = 0; r < e; r += 1) {
                var u = y(
                  h + 4 * r,
                  "i32"
                ), w = pc(u);
                if (w === 1 || w === 2) u = qc(u);
                else if (w === 3) w = pb(u), u = rc(u), u = A(u, w, true);
                else if (w === 4) {
                  w = u;
                  u = pb(w);
                  w = sc(w);
                  for (var x = new Uint8Array(u), G = 0; G < u; G += 1) x[G] = v[w + G];
                  u = x;
                } else u = null;
                p.push(u);
              }
              return p;
            }
            function c(e, h) {
              this.Xa = e;
              this.db = h;
              this.Va = 1;
              this.Hb = [];
            }
            function f(e, h) {
              this.db = h;
              this.xb = ja(e);
              if (this.xb === null) throw Error("Unable to allocate memory for the SQL string");
              this.Cb = this.xb;
              this.ib = this.Nb = null;
            }
            function g(e) {
              this.filename = "dbfile_" + (4294967295 * Math.random() >>> 0);
              e != null && ka(
                this.filename,
                e
              );
              this.handleError(U(this.filename, q));
              this.db = y(q, "i32");
              z && tc(this.db);
              this.Eb = {};
              this.eb = /* @__PURE__ */ new Map();
            }
            function m(e, h) {
              return e.replace(/[A-Z]/g, function(p) {
                return p.toLowerCase();
              }) + ":" + h;
            }
            function t(e) {
              e.forEach(la);
            }
            var z = k.useOldExtensionFunctions !== false, q = oa(4), n = k.cwrap, F = {};
            ea.forEach(function(e) {
              F[da[e]] = e;
            });
            var U = n("sqlite3_open", "number", ["string", "number"]), ma = n("sqlite3_close_v2", "number", ["number"]), za = n("sqlite3_backup_init", "number", ["number", "string", "number", "string"]), na = n(
              "sqlite3_backup_step",
              "number",
              ["number", "number"]
            ), ca = n("sqlite3_backup_finish", "number", ["number"]), Aa = n("sqlite3_exec", "number", ["number", "number", "number", "number", "number"]), N = n("sqlite3_changes", "number", ["number"]), uc = n("sqlite3_sql", "string", ["number"]), vc = n("sqlite3_normalized_sql", "string", ["number"]), Pa = n("sqlite3_prepare_v2", "number", ["number", "number", "number", "number", "number"]), wc = n("sqlite3_bind_text", "number", ["number", "number", "number", "number", "number"]), rb = n("sqlite3_bind_blob", "number", [
              "number",
              "number",
              "number",
              "number",
              "number"
            ]), xc = n("sqlite3_bind_double", "number", ["number", "number", "number"]), yc = n("sqlite3_bind_int", "number", ["number", "number", "number"]), sb = n("sqlite3_bind_int64", "number", ["number", "number", "number"]), zc = typeof n("sqlite3_memory_used", "number", [])() === "bigint", Ac = n("sqlite3_bind_parameter_index", "number", ["number", "string"]), Bc = n("sqlite3_step", "number", ["number"]), ia = n("sqlite3_errmsg", "string", ["number"]), Cc = n("sqlite3_extended_errcode", "number", ["number"]), Dc = n(
              "sqlite3_column_count",
              "number",
              ["number"]
            ), Ec = n("sqlite3_data_count", "number", ["number"]), Fc = n("sqlite3_column_double", "number", ["number", "number"]), Gc = n("sqlite3_column_text", "number", ["number", "number"]), Hc = n("sqlite3_column_blob", "number", ["number", "number"]), tb = n("sqlite3_column_bytes", "number", ["number", "number"]), Ic = n("sqlite3_column_type", "number", ["number", "number"]), Jc = n("sqlite3_column_name", "string", ["number", "number"]), Kc = n("sqlite3_reset", "number", ["number"]), Lc = n("sqlite3_clear_bindings", "number", ["number"]), Mc = n("sqlite3_finalize", "number", ["number"]), ub = n("sqlite3_create_function_v2", "number", "number string number number number number number number number".split(" ")), pc = n("sqlite3_value_type", "number", ["number"]), pb = n("sqlite3_value_bytes", "number", ["number"]), rc = n("sqlite3_value_text", "number", ["number"]), sc = n("sqlite3_value_blob", "number", ["number"]), qc = n("sqlite3_value_double", "number", ["number"]), mc = n("sqlite3_result_double", "", ["number", "number"]), ob = n("sqlite3_result_null", "", ["number"]), nc = n("sqlite3_result_text", "", ["number", "string", "number", "number"]), oc = n("sqlite3_result_blob", "", ["number", "number", "number", "number"]), lc = n("sqlite3_result_int", "", ["number", "number"]), nb = n("sqlite3_result_error", "", ["number", "string", "number"]), vb = n("sqlite3_aggregate_context", "number", ["number", "number"]), tc = n("RegisterExtensionFunctions", "number", ["number"]), wb = n("sqlite3_update_hook", "number", ["number", "number", "number"]);
            c.prototype.bind = function(e) {
              if (!this.Xa) throw "Statement closed";
              this.reset();
              return Array.isArray(e) ? this.ec(e) : e != null && typeof e === "object" ? this.fc(e) : true;
            };
            c.prototype.step = function() {
              if (!this.Xa) throw "Statement closed";
              this.Va = 1;
              var e = Bc(this.Xa);
              switch (e) {
                case 100:
                  return true;
                case 101:
                  return false;
                default:
                  throw this.db.handleError(e);
              }
            };
            c.prototype.Wb = function(e) {
              e == null && (e = this.Va, this.Va += 1);
              return Fc(this.Xa, e);
            };
            c.prototype.tc = function(e) {
              e == null && (e = this.Va, this.Va += 1);
              if (typeof BigInt !== "function") throw Error("BigInt is not supported");
              return BigInt(this.Xb(e));
            };
            c.prototype.Xb = function(e) {
              e == null && (e = this.Va, this.Va += 1);
              var h = Gc(this.Xa, e);
              e = tb(this.Xa, e);
              return A(h, e, true);
            };
            c.prototype.getBlob = function(e) {
              e == null && (e = this.Va, this.Va += 1);
              var h = tb(this.Xa, e);
              e = Hc(this.Xa, e);
              for (var p = new Uint8Array(h), r = 0; r < h; r += 1) p[r] = v[e + r];
              return p;
            };
            c.prototype.get = function(e, h) {
              h = h || {};
              e != null && this.bind(e) && this.step();
              e = [];
              for (var p = Ec(this.Xa), r = 0; r < p; r += 1) switch (Ic(this.Xa, r)) {
                case 1:
                  var u = h.useBigInt ? this.tc(r) : this.Wb(r);
                  e.push(u);
                  break;
                case 2:
                  e.push(this.Wb(r));
                  break;
                case 3:
                  e.push(this.Xb(r));
                  break;
                case 4:
                  e.push(this.getBlob(r));
                  break;
                default:
                  e.push(null);
              }
              return e;
            };
            c.prototype.Lb = function() {
              for (var e = [], h = Dc(this.Xa), p = 0; p < h; p += 1) e.push(Jc(this.Xa, p));
              return e;
            };
            c.prototype.Vb = function(e, h) {
              var p = this.get(e, h);
              e = this.Lb();
              return Object.fromEntries(e.map(function(r, u) {
                return [r, p[u]];
              }));
            };
            c.prototype.xc = function() {
              return uc(this.Xa);
            };
            c.prototype.uc = function() {
              return vc(this.Xa);
            };
            c.prototype.run = function(e) {
              e != null && this.bind(e);
              this.step();
              return this.reset();
            };
            c.prototype.jc = function(e, h) {
              h == null && (h = this.Va, this.Va += 1);
              var p = ja(e);
              this.Hb.push(p);
              this.db.handleError(wc(this.Xa, h, p, l(e), 0));
            };
            c.prototype.dc = function(e, h) {
              h == null && (h = this.Va, this.Va += 1);
              var p = fa(e.length);
              v.set(e, p);
              this.Hb.push(p);
              this.db.handleError(rb(this.Xa, h, p, e.length, 0));
            };
            c.prototype.Rb = function(e, h) {
              h == null && (h = this.Va, this.Va += 1);
              this.db.handleError((e === (e | 0) ? yc : xc)(this.Xa, h, e));
            };
            c.prototype.cc = function(e, h) {
              h == null && (h = this.Va, this.Va += 1);
              if (BigInt.asIntN(64, e) !== e) throw new RangeError("BigInt value is out of range for a 64-bit integer: " + e);
              e = zc ? sb(this.Xa, h, e) : sb(this.Xa, h, Number(BigInt.asIntN(32, e)), Number(e >> BigInt(32)));
              this.db.handleError(e);
            };
            c.prototype.hc = function(e) {
              e == null && (e = this.Va, this.Va += 1);
              rb(this.Xa, e, 0, 0, 0);
            };
            c.prototype.Sb = function(e, h) {
              h == null && (h = this.Va, this.Va += 1);
              switch (typeof e) {
                case "string":
                  this.jc(e, h);
                  return;
                case "number":
                  this.Rb(e, h);
                  return;
                case "bigint":
                  this.cc(e, h);
                  return;
                case "boolean":
                  this.Rb(e + 0, h);
                  return;
                case "object":
                  if (e === null) {
                    this.hc(h);
                    return;
                  }
                  if (e.length != null) {
                    this.dc(e, h);
                    return;
                  }
              }
              throw "Wrong API use : tried to bind a value of an unknown type (" + e + ").";
            };
            c.prototype.fc = function(e) {
              var h = this;
              Object.keys(e).forEach(function(p) {
                var r = Ac(h.Xa, p);
                r !== 0 && h.Sb(e[p], r);
              });
              return true;
            };
            c.prototype.ec = function(e) {
              for (var h = 0; h < e.length; h += 1) this.Sb(e[h], h + 1);
              return true;
            };
            c.prototype.reset = function() {
              this.Kb();
              return Lc(this.Xa) === 0 && Kc(this.Xa) === 0;
            };
            c.prototype.Kb = function() {
              for (var e; (e = this.Hb.pop()) !== void 0; ) ha(e);
            };
            c.prototype.mb = function() {
              this.Kb();
              var e = Mc(this.Xa) === 0;
              delete this.db.Eb[this.Xa];
              this.Xa = 0;
              return e;
            };
            f.prototype.next = function() {
              if (this.xb === null) return { done: true };
              this.ib !== null && (this.ib.mb(), this.ib = null);
              if (!this.db.db) throw this.yb(), Error("Database closed");
              var e = pa(), h = oa(4);
              qa(q);
              qa(h);
              try {
                this.db.handleError(Pa(this.db.db, this.Cb, -1, q, h));
                this.Cb = y(h, "i32");
                var p = y(q, "i32");
                if (p === 0) return this.yb(), { done: true };
                this.ib = new c(p, this.db);
                this.db.Eb[p] = this.ib;
                return { value: this.ib, done: false };
              } catch (r) {
                throw this.Nb = A(this.Cb), this.yb(), r;
              } finally {
                ra(e);
              }
            };
            f.prototype.yb = function() {
              ha(this.xb);
              this.xb = null;
            };
            f.prototype["return"] = function() {
              this.ib !== null && (this.ib.mb(), this.ib = null);
              this.yb();
              return { done: true };
            };
            f.prototype.vc = function() {
              return this.Nb !== null ? this.Nb : A(this.Cb);
            };
            typeof Symbol === "function" && typeof Symbol.iterator === "symbol" && (f.prototype[Symbol.iterator] = function() {
              return this;
            });
            g.prototype.run = function(e, h) {
              if (!this.db) throw "Database closed";
              if (h) {
                e = this.Ob(e, h);
                try {
                  e.step();
                } finally {
                  e.mb();
                }
              } else {
                e = ja(e);
                try {
                  this.handleError(Aa(this.db, e, 0, 0, q));
                } finally {
                  ha(e);
                }
              }
              return this;
            };
            g.prototype.exec = function(e, h, p) {
              if (!this.db) throw "Database closed";
              var r = pa(), u = null, w = null, x = null;
              try {
                x = w = ja(e);
                var G = oa(4);
                for (e = []; y(x, "i8") !== 0; ) {
                  qa(q);
                  qa(G);
                  this.handleError(Pa(this.db, x, -1, q, G));
                  var S = y(q, "i32");
                  x = y(G, "i32");
                  if (S !== 0) {
                    var D = null;
                    u = new c(S, this);
                    for (h != null && u.bind(h); u.step(); ) D === null && (D = { columns: u.Lb(), values: [] }, e.push(D)), D.values.push(u.get(null, p));
                    u.mb();
                  }
                }
                return e;
              } catch (K) {
                throw u && u.mb(), K;
              } finally {
                w && ha(w), ra(r);
              }
            };
            g.prototype.qc = function(e, h, p, r, u) {
              typeof h === "function" && (r = p, p = h, h = void 0);
              e = this.Ob(e, h);
              try {
                for (; e.step(); ) p(e.Vb(
                  null,
                  u
                ));
              } finally {
                e.mb();
              }
              if (typeof r === "function") return r();
            };
            g.prototype.Ob = function(e, h) {
              e = ja(e);
              try {
                qa(q), this.handleError(Pa(this.db, e, -1, q, 0));
              } finally {
                ha(e);
              }
              e = y(q, "i32");
              if (e === 0) throw "Nothing to prepare";
              var p = new c(e, this);
              h != null && p.bind(h);
              return this.Eb[e] = p;
            };
            g.prototype.Ac = function(e) {
              return new f(e, this);
            };
            g.prototype.sc = function() {
              if (!this.db) throw Error("Database closed");
              var e = this.filename + "_export";
              ka(e, []);
              var h = 0, p = 0;
              try {
                var r = B(e).node, u = null, w = r.Ta.write;
                r.Ta = Object.create(r.Ta);
                r.Ta.write = function(S, D, K, V, T) {
                  if (u === null) return w(S, D, K, V, T);
                  r.Ya.set(D.subarray(K, K + V), T);
                  r.Za = Math.max(r.Za, T + V);
                  return V;
                };
                var x = U(e, q);
                h = y(q, "i32");
                if (x !== 0) throw Error(ia(h));
                p = za(h, "main", this.db, "main");
                if (p === 0) throw Error(ia(h));
                x = na(p, 0);
                if (x === 0) {
                  var G = this.exec("PRAGMA main.page_count; PRAGMA main.page_size");
                  u = new Uint8Array(G[0].values[0][0] * G[1].values[0][0]);
                  r.Ya = u;
                  x = na(p, -1);
                }
                if (x === 5 || x === 6) throw Error("Unable to export: SQLite is busy or locked. Finish active write transactions before exporting.");
                if (x !== 101) throw Error(ia(h));
                x = ca(p);
                p = 0;
                if (x !== 0) throw Error(ia(h));
                x = ma(h);
                if (x !== 0) throw Error(ia(h));
                h = 0;
                u = new Uint8Array(r.Ya.buffer, r.Ya.byteOffset, r.Za);
                u.length > 0 && (u[18] = 1, u[19] = 1);
                return u;
              } finally {
                p !== 0 && ca(p), h !== 0 && ma(h), sa("/" + e);
              }
            };
            g.prototype.close = function() {
              this.db !== null && (Object.values(this.Eb).forEach(function(e) {
                e.mb();
              }), this.eb.forEach(t), this.eb.clear(), this.ob && (la(this.ob), this.ob = void 0), this.handleError(ma(this.db)), sa("/" + this.filename), this.db = null);
            };
            g.prototype.handleError = function(e) {
              if (e === 0) return null;
              var h = ia(this.db);
              var p = Cc(this.db);
              (p & 255) !== (e & 255) && (p = e);
              e = Error(h);
              e.code = F[p];
              e.errcode = p;
              throw e;
            };
            g.prototype.wc = function() {
              return N(this.db);
            };
            g.prototype.nc = function(e, h) {
              var p = m(e, h.length);
              this.eb.has(p) && (t(this.eb.get(p)), this.eb.delete(p));
              var r = ta(function(u, w, x) {
                w = d(w, x);
                try {
                  var G = h.apply(null, w);
                } catch (S) {
                  a(u, S);
                  return;
                }
                b(u, G);
              }, "viii");
              this.eb.set(p, [r]);
              this.handleError(ub(this.db, e, h.length, 1, 0, r, 0, 0, 0));
              return this;
            };
            g.prototype.mc = function(e, h) {
              function p(D) {
                x.has(D) || x.set(D, r());
                return x.get(D);
              }
              var r = h.init || function() {
                return null;
              }, u = h.finalize || function(D) {
                return D;
              }, w = h.step;
              if (!w) throw "An aggregate function must have a step function in " + e;
              var x = /* @__PURE__ */ new Map();
              h = m(e, w.length - 1);
              this.eb.has(h) && (t(this.eb.get(h)), this.eb.delete(h));
              var G = ta(function(D, K, V) {
                var T = vb(D, 1), Ra = p(T);
                K = d(K, V);
                Ra = [Ra].concat(K);
                try {
                  x.set(T, w.apply(null, Ra));
                } catch (Nc) {
                  x.delete(T), a(D, Nc);
                }
              }, "viii"), S = ta(
                function(D) {
                  var K = vb(D, 1);
                  try {
                    var V = u(p(K));
                  } catch (T) {
                    x.delete(K);
                    a(D, T);
                    return;
                  }
                  b(D, V);
                  x.delete(K);
                },
                "vi"
              );
              this.eb.set(h, [G, S]);
              this.handleError(ub(this.db, e, w.length - 1, 1, 0, 0, G, S, 0));
              return this;
            };
            g.prototype.Hc = function(e) {
              this.ob && (wb(this.db, 0, 0), la(this.ob), this.ob = void 0);
              if (!e) return this;
              this.ob = ta(function(h, p, r, u, w) {
                switch (p) {
                  case 18:
                    h = "insert";
                    break;
                  case 23:
                    h = "update";
                    break;
                  case 9:
                    h = "delete";
                    break;
                  default:
                    throw "unknown operationCode in updateHook callback: " + p;
                }
                r = A(r);
                u = A(u);
                if (w > Number.MAX_SAFE_INTEGER) throw "rowId too big to fit inside a Number";
                e(h, r, u, Number(w));
              }, "viiiij");
              wb(
                this.db,
                this.ob,
                0
              );
              return this;
            };
            c.prototype.bind = c.prototype.bind;
            c.prototype.step = c.prototype.step;
            c.prototype.get = c.prototype.get;
            c.prototype.getColumnNames = c.prototype.Lb;
            c.prototype.getAsObject = c.prototype.Vb;
            c.prototype.getSQL = c.prototype.xc;
            c.prototype.getNormalizedSQL = c.prototype.uc;
            c.prototype.run = c.prototype.run;
            c.prototype.reset = c.prototype.reset;
            c.prototype.freemem = c.prototype.Kb;
            c.prototype.free = c.prototype.mb;
            f.prototype.next = f.prototype.next;
            f.prototype.getRemainingSQL = f.prototype.vc;
            g.prototype.run = g.prototype.run;
            g.prototype.exec = g.prototype.exec;
            g.prototype.each = g.prototype.qc;
            g.prototype.prepare = g.prototype.Ob;
            g.prototype.iterateStatements = g.prototype.Ac;
            g.prototype["export"] = g.prototype.sc;
            g.prototype.close = g.prototype.close;
            g.prototype.handleError = g.prototype.handleError;
            g.prototype.getRowsModified = g.prototype.wc;
            g.prototype.create_function = g.prototype.nc;
            g.prototype.create_aggregate = g.prototype.mc;
            g.prototype.updateHook = g.prototype.Hc;
            k.Database = g;
            k.constants = Object.freeze(da);
          };
          var ua = "./this.program", va = globalThis.document?.currentScript?.src;
          ba && (va = self.location.href);
          var wa = "", xa, ya;
          if (aa || ba) {
            try {
              wa = new URL(".", va).href;
            } catch {
            }
            ba && (ya = (a) => {
              var b = new XMLHttpRequest();
              b.open("GET", a, false);
              b.responseType = "arraybuffer";
              b.send(null);
              return new Uint8Array(b.response);
            });
            xa = async (a) => {
              a = await fetch(a, { credentials: "same-origin" });
              if (a.ok) return a.arrayBuffer();
              throw Error(a.status + " : " + a.url);
            };
          }
          var Ba = console.log.bind(console), C = console.error.bind(console), Ca, Da = false, Ea;
          function Fa() {
            if (!v?.buffer?.resizable) {
              var a = Ga.buffer;
              v = new Int8Array(a);
              Ha = new Int16Array(a);
              E = new Uint8Array(a);
              H = new Int32Array(a);
              I = new Uint32Array(a);
              Ia = new Float32Array(a);
              Ja = new Float64Array(a);
              J = new BigInt64Array(a);
            }
          }
          function Ka() {
            var a = k.preRun;
            a && (typeof a === "function" && (a = [a]), La.push(...a));
            for (a = La; a.length > 0; ) a.shift()(k);
          }
          function Ma() {
            var a = k.postRun;
            a && (typeof a === "function" && (a = [a]), Na.push(...a));
            for (a = Na; a.length > 0; ) a.shift()(k);
          }
          function Oa(a) {
            k.onAbort?.(a);
            a = `Aborted(${a})`;
            C(a);
            Da = true;
            throw new WebAssembly.RuntimeError(a + ". Build with -sASSERTIONS for more info.");
          }
          var Qa;
          async function Sa(a) {
            if (!Ca) try {
              return await xa(a);
            } catch {
            }
            if (a == Qa && Ca) a = new Uint8Array(Ca);
            else if (ya) a = ya(a);
            else throw "both async and sync fetching of the wasm failed";
            return a;
          }
          async function Ta(a, b) {
            try {
              var d = await Sa(a);
              return await WebAssembly.instantiate(d, b);
            } catch (c) {
              C(`failed to asynchronously prepare wasm: ${c}`), Oa(c);
            }
          }
          async function Ua(a) {
            var b = Qa;
            if (!Ca) try {
              var d = fetch(b, { credentials: "same-origin" });
              return await WebAssembly.instantiateStreaming(d, a);
            } catch (c) {
              C(`wasm streaming compile failed: ${c}`), C("falling back to ArrayBuffer instantiation");
            }
            return Ta(b, a);
          }
          class Va {
            name = "ExitStatus";
            constructor(a) {
              this.message = `Program terminated with exit(${a})`;
              this.status = a;
            }
          }
          var v, Na = [], La = [], Wa = true, E, Xa = new TextDecoder(), Ya = (a, b, d, c) => {
            d = b + d;
            if (c) return d;
            for (; a[b] && !(b >= d); ) ++b;
            return b;
          }, A = (a, b, d) => a ? Xa.decode(E.subarray(a, Ya(E, a, b, d))) : "", Za = (a, b) => {
            for (var d = 0, c = a.length - 1; c >= 0; c--) {
              var f = a[c];
              f === "." ? a.splice(c, 1) : f === ".." ? (a.splice(c, 1), d++) : d && (a.splice(c, 1), d--);
            }
            if (b) for (; d; d--) a.unshift("..");
            return a;
          }, $a = (a) => {
            var b = a.charAt(0) === "/", d = a.slice(-1) === "/";
            (a = Za(a.split("/").filter((c) => !!c), !b).join("/")) || b || (a = ".");
            a && d && (a += "/");
            return (b ? "/" : "") + a;
          }, ab = (a) => {
            var b = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(a).slice(1);
            a = b[0];
            b = b[1];
            if (!a && !b) return ".";
            b &&= b.slice(0, -1);
            return a + b;
          }, bb = (a) => a && a.match(/([^\/]+|\/)\/*$/)[1], cb = (...a) => {
            for (var b = "", d = false, c = a.length - 1; c >= -1 && !d; c--) {
              d = c >= 0 ? a[c] : "/";
              if (typeof d !== "string") throw new TypeError("Arguments to path.resolve must be strings");
              if (!d) return "";
              b = d + "/" + b;
              d = d.charAt(0) === "/";
            }
            b = Za(b.split("/").filter((f) => !!f), !d).join("/");
            return (d ? "/" : "") + b || ".";
          }, l = (a) => {
            for (var b = 0, d = 0; d < a.length; ++d) {
              var c = a.codePointAt(d);
              c <= 127 ? b++ : c <= 2047 ? b += 2 : c <= 65535 ? b += 3 : (b += 4, d++);
            }
            return b;
          }, L = (a, b, d, c) => {
            if (!(c > 0)) return 0;
            var f = d;
            c = d + c - 1;
            for (var g = 0; g < a.length; ++g) {
              var m = a.codePointAt(g);
              if (m <= 127) {
                if (d >= c) break;
                b[d++] = m;
              } else if (m <= 2047) {
                if (d + 1 >= c) break;
                b[d++] = 192 | m >> 6;
                b[d++] = 128 | m & 63;
              } else if (m <= 65535) {
                if (d + 2 >= c) break;
                b[d++] = 224 | m >> 12;
                b[d++] = 128 | m >> 6 & 63;
                b[d++] = 128 | m & 63;
              } else {
                if (d + 3 >= c) break;
                b[d++] = 240 | m >> 18;
                b[d++] = 128 | m >> 12 & 63;
                b[d++] = 128 | m >> 6 & 63;
                b[d++] = 128 | m & 63;
                g++;
              }
            }
            b[d] = 0;
            return d - f;
          }, db = (a) => {
            var b = Array(l(a) + 1);
            a = L(a, b, 0, b.length);
            b.length = a;
            return b;
          }, eb = (a, b) => {
            var d = 0;
            a && (d |= 365);
            b && (d |= 146);
            return d;
          }, M = { gb: null, kb() {
            return M.createNode(null, "/", 16895, 0);
          }, createNode(a, b, d, c) {
            if ((d & 61440) === 24576 || (d & 61440) === 4096) throw new O(63);
            M.gb || (M.gb = { dir: { node: { cb: M.Ua.cb, hb: M.Ua.hb, ub: M.Ua.ub, zb: M.Ua.zb, ac: M.Ua.ac, Gb: M.Ua.Gb, Db: M.Ua.Db, Qb: M.Ua.Qb, Fb: M.Ua.Fb }, stream: { fb: M.Ta.fb } }, file: { node: { cb: M.Ua.cb, hb: M.Ua.hb }, stream: { fb: M.Ta.fb, read: M.Ta.read, write: M.Ta.write, Ab: M.Ta.Ab, Bb: M.Ta.Bb } }, link: { node: { cb: M.Ua.cb, hb: M.Ua.hb, nb: M.Ua.nb }, stream: {} }, Tb: { node: { cb: M.Ua.cb, hb: M.Ua.hb }, stream: fb } });
            d = gb(a, b, d, c);
            P(d.mode) ? (d.Ua = M.gb.dir.node, d.Ta = M.gb.dir.stream, d.Ya = {}) : (d.mode & 61440) === 32768 ? (d.Ua = M.gb.file.node, d.Ta = M.gb.file.stream, d.Za = 0, d.Ya = M.rc ?? (M.rc = new Uint8Array(0))) : (d.mode & 61440) === 40960 ? (d.Ua = M.gb.link.node, d.Ta = M.gb.link.stream) : (d.mode & 61440) === 8192 && (d.Ua = M.gb.Tb.node, d.Ta = M.gb.Tb.stream);
            d.jb = d.ab = d.$a = Date.now();
            a && (a.Ya[b] = d, a.jb = a.ab = a.$a = d.jb);
            return d;
          }, Ua: { cb(a) {
            var b = {};
            b.oc = (a.mode & 61440) === 8192 ? a.id : 1;
            b.zc = a.id;
            b.mode = a.mode;
            b.Cc = 1;
            b.uid = 0;
            b.yc = 0;
            b.wb = a.wb;
            P(a.mode) ? b.size = 4096 : (a.mode & 61440) === 32768 ? b.size = a.Za : (a.mode & 61440) === 40960 ? b.size = a.link.length : b.size = 0;
            b.jb = new Date(a.jb);
            b.ab = new Date(a.ab);
            b.$a = new Date(a.$a);
            b.kc = 4096;
            b.lc = Math.ceil(b.size / b.kc);
            return b;
          }, hb(a, b) {
            for (var d of ["mode", "atime", "mtime", "ctime"]) b[d] != null && (a[d] = b[d]);
            b.size !== void 0 && (b = b.size, a.Za != b && (d = a.Ya, a.Ya = new Uint8Array(b), a.Ya.set(d.subarray(0, Math.min(b, a.Za))), a.Za = b));
          }, ub() {
            M.Ib || (M.Ib = new O(44), M.Ib.stack = "<generic error, no stack>");
            throw M.Ib;
          }, zb(a, b, d, c) {
            return M.createNode(
              a,
              b,
              d,
              c
            );
          }, ac(a, b, d) {
            try {
              var c = hb(b, d);
            } catch (g) {
            }
            if (c && P(a.mode)) for (var f in c.Ya) throw new O(55);
            delete a.parent.Ya[a.name];
            b.Ya[d] = a;
            a.name = d;
            b.$a = b.ab = a.parent.$a = a.parent.ab = Date.now();
          }, Gb(a, b) {
            delete a.Ya[b];
            a.$a = a.ab = Date.now();
          }, Db(a, b) {
            var d = hb(a, b), c;
            for (c in d.Ya) throw new O(55);
            delete a.Ya[b];
            a.$a = a.ab = Date.now();
          }, Qb(a) {
            return [".", "..", ...Object.keys(a.Ya)];
          }, Fb(a, b, d) {
            a = M.createNode(a, b, 41471, 0);
            a.link = d;
            return a;
          }, nb(a) {
            if ((a.mode & 61440) !== 40960) throw new O(28);
            return a.link;
          } }, Ta: { read(a, b, d, c, f) {
            if (f >= a.node.Za) return 0;
            c = Math.min(a.node.Za - f, c);
            b.set(a.node.Ya.subarray(f, f + c), d);
            return c;
          }, write(a, b, d, c, f, g) {
            b.buffer === v.buffer && (g = false);
            if (!c) return 0;
            a = a.node;
            a.ab = a.$a = Date.now();
            if (g) a.Ya = b.subarray(d, d + c), a.Za = c;
            else if (a.Za || f) {
              g = f + c;
              var m = a.Ya.length;
              m >= g || (g = Math.max(g, m * (m < 1048576 ? 2 : 1.125) >>> 0), m && (g = Math.max(g, 256)), m = a.Ya.subarray(0, a.Za), a.Ya = new Uint8Array(g), a.Ya.set(m));
              a.Ya.set(b.subarray(d, d + c), f);
              a.Za = Math.max(a.Za, f + c);
            } else a.Ya = b.slice(d, d + c), a.Za = c;
            return c;
          }, fb(a, b, d) {
            d === 1 ? b += a.position : d === 2 && (a.node.mode & 61440) === 32768 && (b += a.node.Za);
            if (b < 0) throw new O(28);
            return b;
          }, Ab(a, b, d, c, f) {
            if ((a.node.mode & 61440) !== 32768) throw new O(43);
            a = a.node.Ya;
            if (f & 2 || a.buffer !== v.buffer) {
              f = true;
              c = Math.ceil(b / 65536) * 65536;
              var g = ib(65536, c);
              g && E.fill(0, g, g + c);
              c = g;
              if (!c) throw new O(48);
              if (a) {
                if (d > 0 || d + b < a.length) a = a.subarray ? a.subarray(d, d + b) : a.slice(d, d + b);
                v.set(a, c);
              }
            } else f = false, c = a.byteOffset;
            return { Fc: c, bc: f };
          }, Bb(a, b, d, c) {
            M.Ta.write(a, b, 0, c, d, false);
            return 0;
          } } }, jb = [], kb = (a) => {
            var b = Ya(a, 0);
            return Xa.decode(a.buffer ? a.subarray(0, b) : new Uint8Array(a.slice(0, b)));
          }, lb = [];
          function mb(a, b) {
            lb[a] = { input: [], output: [], sb: b };
            qb(a, xb);
          }
          var xb = { open(a) {
            var b = lb[a.node.wb];
            if (!b) throw new O(43);
            a.bb = b;
            a.seekable = false;
          }, close(a) {
            a.bb.sb.tb(a.bb);
          }, tb(a) {
            a.bb.sb.tb(a.bb);
          }, read(a, b, d, c) {
            if (!a.bb || !a.bb.sb.Yb) throw new O(60);
            for (var f = 0, g = 0; g < c; g++) {
              try {
                var m = a.bb.sb.Yb(a.bb);
              } catch (t) {
                throw new O(29);
              }
              if (m === void 0 && !f) throw new O(6);
              if (m === null || m === void 0) break;
              f++;
              b[d + g] = m;
              if (m === 10) break;
            }
            f && (a.node.jb = Date.now());
            return f;
          }, write(a, b, d, c) {
            if (!a.bb || !a.bb.sb.Pb) throw new O(60);
            try {
              for (var f = 0; f < c; f++) a.bb.sb.Pb(a.bb, b[d + f]);
            } catch (g) {
              throw new O(29);
            }
            c && (a.node.ab = a.node.$a = Date.now());
            return f;
          } }, yb = { Yb() {
            a: {
              if (!jb.length) {
                var a = null;
                globalThis.window?.prompt && (a = window.prompt("Input: "), a !== null && (a += "\n"));
                if (!a) {
                  a = null;
                  break a;
                }
                jb = db(a);
              }
              a = jb.shift();
            }
            return a;
          }, Pb(a, b) {
            b === null || b === 10 ? (Ba(kb(a.output)), a.output = []) : b != 0 && a.output.push(b);
          }, tb(a) {
            a.output?.length > 0 && (Ba(kb(a.output)), a.output = []);
          }, Oc() {
            return { Kc: 25856, Mc: 5, Jc: 191, Lc: 35387, Ic: [3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
          }, Pc() {
            return 0;
          }, Qc() {
            return [
              24,
              80
            ];
          } }, zb = { Pb(a, b) {
            b === null || b === 10 ? (C(kb(a.output)), a.output = []) : b != 0 && a.output.push(b);
          }, tb(a) {
            a.output?.length > 0 && (C(kb(a.output)), a.output = []);
          } }, Ab = () => (a) => (crypto.getRandomValues(a), 0), Bb = (a) => (Bb = Ab())(a), Cb = null, Db = {}, Eb = [], Fb = 1, Q = [], Gb = false, Hb = true, Ib = {}, O = class {
            name = "ErrnoError";
            constructor(a) {
              this.Wa = a;
            }
          }, Jb = class {
            shared = {};
            node = null;
            get flags() {
              return this.shared.flags;
            }
            set flags(a) {
              this.shared.flags = a;
            }
            get position() {
              return this.shared.position;
            }
            set position(a) {
              this.shared.position = a;
            }
          }, Kb = class {
            Ua = {};
            Ta = {};
            qb = null;
            constructor(a, b, d, c) {
              a ||= this;
              this.parent = a;
              this.kb = a.kb;
              this.id = Fb++;
              this.name = b;
              this.mode = d;
              this.wb = c;
              this.jb = this.ab = this.$a = Date.now();
            }
            get read() {
              return (this.mode & 365) === 365;
            }
            set read(a) {
              a ? this.mode |= 365 : this.mode &= -366;
            }
            get write() {
              return (this.mode & 146) === 146;
            }
            set write(a) {
              a ? this.mode |= 146 : this.mode &= -147;
            }
            Ec() {
            }
          };
          function B(a, b = {}) {
            if (!a) throw new O(44);
            b.Jb ?? (b.Jb = true);
            a.charAt(0) === "/" || (a = "//" + a);
            var d = 0;
            a: for (; d < 40; d++) {
              a = a.split("/").filter((t) => !!t);
              for (var c = Cb, f = "/", g = 0; g < a.length; g++) {
                var m = g === a.length - 1;
                if (m && b.parent) break;
                if (a[g] !== ".") if (a[g] === "..") if (f = ab(f), c === c.parent) {
                  a = f + "/" + a.slice(g + 1).join("/");
                  d--;
                  continue a;
                } else c = c.parent;
                else {
                  f = $a(f + "/" + a[g]);
                  try {
                    c = hb(c, a[g]);
                  } catch (t) {
                    if (t?.Wa === 44 && m && b.Dc) return { path: f };
                    throw t;
                  }
                  !c.qb || m && !b.Jb || (c = c.qb.root);
                  if ((c.mode & 61440) === 40960 && (!m || b.pb)) {
                    if (!c.Ua.nb) throw new O(52);
                    c = c.Ua.nb(c);
                    c.charAt(0) === "/" || (c = ab(f) + "/" + c);
                    a = c + "/" + a.slice(g + 1).join("/");
                    continue a;
                  }
                }
              }
              return { path: f, node: c };
            }
            throw new O(32);
          }
          function Lb(a) {
            for (var b; ; ) {
              if (a === a.parent) return a = a.kb.$b, b ? a[a.length - 1] !== "/" ? `${a}/${b}` : a + b : a;
              b = b ? `${a.name}/${b}` : a.name;
              a = a.parent;
            }
          }
          function Mb(a, b) {
            for (var d = 0, c = 0; c < b.length; c++) d = (d << 5) - d + b.charCodeAt(c) | 0;
            return (a + d >>> 0) % Q.length;
          }
          function Nb(a) {
            var b = Mb(a.parent.id, a.name);
            if (Q[b] === a) Q[b] = a.rb;
            else for (b = Q[b]; b; ) {
              if (b.rb === a) {
                b.rb = a.rb;
                break;
              }
              b = b.rb;
            }
          }
          function hb(a, b) {
            var d = P(a.mode) ? (d = Ob(a, "x")) ? d : a.Ua.ub ? 0 : 2 : 54;
            if (d) throw new O(d);
            for (d = Q[Mb(a.id, b)]; d; d = d.rb) {
              var c = d.name;
              if (d.parent.id === a.id && c === b) return d;
            }
            return a.Ua.ub(a, b);
          }
          function gb(a, b, d, c) {
            a = new Kb(a, b, d, c);
            b = Mb(a.parent.id, a.name);
            a.rb = Q[b];
            return Q[b] = a;
          }
          function P(a) {
            return (a & 61440) === 16384;
          }
          function Ob(a, b) {
            return Hb ? 0 : b.includes("r") && !(a.mode & 292) || b.includes("w") && !(a.mode & 146) || b.includes("x") && !(a.mode & 73) ? 2 : 0;
          }
          function Pb(a, b) {
            if (!P(a.mode)) return 54;
            try {
              return hb(a, b), 20;
            } catch (d) {
            }
            return Ob(a, "wx");
          }
          function Qb(a, b, d) {
            try {
              var c = hb(a, b);
            } catch (f) {
              return f.Wa;
            }
            if (a = Ob(a, "wx")) return a;
            if (d) {
              if (!P(c.mode)) return 54;
              if (c === c.parent || Lb(c) === "/") return 10;
            } else if (P(c.mode)) return 31;
            return 0;
          }
          function Rb(a) {
            if (!a) throw new O(63);
            return a;
          }
          function R(a) {
            a = Eb[a];
            if (!a) throw new O(8);
            return a;
          }
          function Sb(a, b = -1) {
            a = Object.assign(new Jb(), a);
            if (b == -1) a: {
              for (b = 0; b <= 4096; b++) if (!Eb[b]) break a;
              throw new O(33);
            }
            a.lb = b;
            return Eb[b] = a;
          }
          function Tb(a, b = -1) {
            a = Sb(a, b);
            a.Ta?.Nc?.(a);
            return a;
          }
          function Ub(a, b, d) {
            var c = a?.Ta.hb;
            a = c ? a : b;
            c ??= b.Ua.hb;
            Rb(c);
            try {
              c(a, d);
            } catch (f) {
              if (f instanceof RangeError) throw new O(22);
              throw f;
            }
          }
          var fb = { open(a) {
            a.Ta = Db[a.node.wb].Ta;
            a.Ta.open?.(a);
          }, fb() {
            throw new O(70);
          } };
          function qb(a, b) {
            Db[a] = { Ta: b };
          }
          function Vb(a, b) {
            var d = b === "/";
            if (d && Cb) throw new O(10);
            if (!d && b) {
              var c = B(b, { Jb: false });
              b = c.path;
              c = c.node;
              if (c.qb) throw new O(10);
              if (!P(c.mode)) throw new O(54);
            }
            b = { type: a, Rc: {}, $b: b, Bc: [] };
            a = a.kb(b);
            a.kb = b;
            b.root = a;
            d ? Cb = a : c && (c.qb = b, c.kb && c.kb.Bc.push(b));
          }
          function Wb(a, b, d) {
            var c = B(a, { parent: true }).node;
            a = bb(a);
            if (!a) throw new O(28);
            if (a === "." || a === "..") throw new O(20);
            var f = Pb(c, a);
            if (f) throw new O(f);
            if (!c.Ua.zb) throw new O(63);
            return c.Ua.zb(c, a, b, d);
          }
          function Xb(a, b = 438) {
            return Wb(a, b & 4095 | 32768, 0);
          }
          function W(a, b = 511) {
            return Wb(a, b & 1023 | 16384, 0);
          }
          function Yb(a, b, d) {
            typeof d === "undefined" && (d = b, b = 438);
            Wb(a, b | 8192, d);
          }
          function Zb(a, b) {
            if (!cb(a)) throw new O(44);
            var d = B(b, { parent: true }).node;
            if (!d) throw new O(44);
            b = bb(b);
            var c = Pb(d, b);
            if (c) throw new O(c);
            if (!d.Ua.Fb) throw new O(63);
            d.Ua.Fb(d, b, a);
          }
          function $b(a) {
            var b = B(a, { parent: true }).node;
            a = bb(a);
            var d = hb(b, a), c = Qb(b, a, true);
            if (c) throw new O(c);
            if (!b.Ua.Db) throw new O(63);
            if (d.qb) throw new O(10);
            b.Ua.Db(b, a);
            Nb(d);
          }
          function sa(a) {
            var b = B(a, { parent: true }).node;
            if (!b) throw new O(44);
            a = bb(a);
            var d = hb(b, a), c = Qb(b, a, false);
            if (c) throw new O(c);
            if (!b.Ua.Gb) throw new O(63);
            if (d.qb) throw new O(10);
            b.Ua.Gb(b, a);
            Nb(d);
          }
          function ac(a, b = false) {
            a = B(a, { pb: !b }).node;
            return Rb(a.Ua.cb)(a);
          }
          function bc(a, b, d) {
            Ub(a, b, { mode: d & 4095 | b.mode & -4096, $a: Date.now(), Ub: false });
          }
          function cc(a, b) {
            a = typeof a === "string" ? B(a, { pb: true }).node : a;
            bc(null, a, b);
          }
          function dc(a, b, d) {
            if (P(b.mode)) throw new O(31);
            if ((b.mode & 61440) !== 32768) throw new O(28);
            var c = Ob(b, "w");
            if (c) throw new O(c);
            Ub(a, b, { size: d, timestamp: Date.now() });
          }
          function ec(a, b, d, c = false) {
            a = B(a, { pb: !c });
            Ub(null, a.node, { jb: b, ab: d, Ub: c });
          }
          function fc(a, b, d = 438) {
            if (a === "") throw new O(44);
            if (typeof b === "string") {
              var c = { r: 0, "r+": 2, w: 577, "w+": 578, a: 1089, "a+": 1090 }[b];
              if (typeof c === "undefined") throw Error(`Unknown file open mode: ${b}`);
              b = c;
            }
            d = b & 64 ? d & 4095 | 32768 : 0;
            if (typeof a === "object") c = a;
            else {
              var f = a.endsWith("/");
              a = B(a, { pb: !(b & 131072), Dc: true });
              c = a.node;
              a = a.path;
            }
            var g = false;
            if (b & 64) if (c) {
              if (b & 128) throw new O(20);
            } else {
              if (f) throw new O(31);
              c = Wb(a, d | 511, 0);
              g = true;
            }
            if (!c) throw new O(44);
            (c.mode & 61440) === 8192 && (b &= -513);
            if (b & 65536 && !P(c.mode)) throw new O(54);
            if (!g && (c ? (c.mode & 61440) === 40960 ? f = 32 : (f = ["r", "w", "rw"][b & 3], b & 512 && (f += "w"), f = P(c.mode) && (f !== "r" || b & 576) ? 31 : Ob(c, f)) : f = 44, f)) throw new O(f);
            b & 512 && !g && (f = c, f = typeof f === "string" ? B(f, { pb: true }).node : f, dc(null, f, 0));
            b &= -131713;
            f = Sb({ node: c, path: Lb(c), flags: b, seekable: true, position: 0, Ta: c.Ta, Gc: [], error: false });
            f.Ta.open && f.Ta.open(f);
            g && cc(c, d & 511);
            !k.logReadFiles || b & 1 || a in Ib || (Ib[a] = 1, C(`read file: ${a}`));
            return f;
          }
          function hc(a) {
            if (a.lb === null) throw new O(8);
            a.Mb && (a.Mb = null);
            a.node?.Ec();
            try {
              a.Ta.close && a.Ta.close(a);
            } catch (b) {
              throw b;
            } finally {
              Eb[a.lb] = null;
            }
            a.lb = null;
          }
          function ic(a, b, d) {
            if (a.lb === null) throw new O(8);
            if (!a.seekable || !a.Ta.fb) throw new O(70);
            if (d != 0 && d != 1 && d != 2) throw new O(28);
            a.position = a.Ta.fb(a, b, d);
            a.Gc = [];
          }
          function jc(a, b, d, c, f) {
            if (c < 0 || f < 0) throw new O(28);
            if (a.lb === null) throw new O(8);
            if ((a.flags & 2097155) === 0) throw new O(8);
            if (P(a.node.mode)) throw new O(31);
            if (!a.Ta.write) throw new O(28);
            a.seekable && a.flags & 1024 && ic(a, 0, 2);
            var g = typeof f !== "undefined";
            if (!g) f = a.position;
            else if (!a.seekable) throw new O(70);
            b = a.Ta.write(a, b, d, c, f, void 0);
            g || (a.position += b);
            return b;
          }
          function kc() {
            var a, b, d;
            Gb = true;
            a ??= k.stdin;
            b ??= k.stdout;
            d ??= k.stderr;
            a ? X("stdin", a) : Zb("/dev/tty", "/dev/stdin");
            b ? X("stdout", null, b) : Zb("/dev/tty", "/dev/stdout");
            d ? X("stderr", null, d) : Zb("/dev/tty1", "/dev/stderr");
            fc("/dev/stdin", 0);
            fc("/dev/stdout", 1);
            fc("/dev/stderr", 1);
          }
          function ka(a, b) {
            var d = "/", c = a;
            d && (d = typeof d === "string" ? d : Lb(d), c = a ? $a(d + "/" + a) : d);
            a = eb(true, true);
            c = Xb(c, a);
            b && (typeof b === "string" && (b = db(b)), b.subarray || (b = new Uint8Array(b)), cc(c, a | 146), d = fc(c, 577), jc(d, b, 0, b.length, 0), hc(d), cc(c, a));
          }
          function X(a, b, d) {
            a = $a("/dev/" + a);
            var c = eb(!!b, !!d);
            X.Zb ?? (X.Zb = 64);
            var f = X.Zb++ << 8 | 0;
            qb(f, { open(g) {
              g.seekable = false;
            }, close() {
              d?.buffer?.length && d(10);
            }, read(g, m, t, z) {
              for (var q = 0, n = 0; n < z; n++) {
                try {
                  var F = b();
                } catch (U) {
                  throw new O(29);
                }
                if (F === void 0 && !q) throw new O(6);
                if (F === null || F === void 0) break;
                q++;
                m[t + n] = F;
              }
              q && (g.node.jb = Date.now());
              return q;
            }, write(g, m, t, z) {
              for (var q = 0; q < z; q++) try {
                d(m[t + q]);
              } catch (n) {
                throw new O(29);
              }
              z && (g.node.ab = g.node.$a = Date.now());
              return q;
            } });
            Yb(a, c, f);
          }
          var Y = {}, H, J, I;
          function Oc(a, b, d = false) {
            if (b.charAt(0) === "/") return b;
            a = a === -100 ? "/" : R(a).path;
            if (b.length == 0) {
              if (!d) throw new O(44);
              return a;
            }
            return a + "/" + b;
          }
          function Pc(a, b) {
            I[a >> 2] = b.oc;
            I[a + 4 >> 2] = b.mode;
            I[a + 8 >> 2] = b.Cc;
            I[a + 12 >> 2] = b.uid;
            I[a + 16 >> 2] = b.yc;
            I[a + 20 >> 2] = b.wb;
            J[a + 24 >> 3] = BigInt(b.size);
            H[a + 32 >> 2] = 4096;
            H[a + 36 >> 2] = b.lc;
            var d = b.jb.getTime(), c = b.ab.getTime(), f = b.$a.getTime();
            J[a + 40 >> 3] = BigInt(Math.floor(d / 1e3));
            I[a + 48 >> 2] = d % 1e3 * 1e3 * 1e3;
            J[a + 56 >> 3] = BigInt(Math.floor(c / 1e3));
            I[a + 64 >> 2] = c % 1e3 * 1e3 * 1e3;
            J[a + 72 >> 3] = BigInt(Math.floor(f / 1e3));
            I[a + 80 >> 2] = f % 1e3 * 1e3 * 1e3;
            J[a + 88 >> 3] = BigInt(b.zc);
            return 0;
          }
          var Qc = void 0, Ha, Rc = () => {
            var a = H[+Qc >> 2];
            Qc += 4;
            return a;
          }, Sc = 0, Tc = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335], Uc = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334], Vc = (a) => {
            if (!(a instanceof Va || a == "unwind")) throw a;
          }, Wc = (a) => {
            Ea = a;
            Wa || Sc > 0 || (k.onExit?.(a), Da = true);
            throw new Va(a);
          }, Xc = {}, Yc = {}, $c = () => {
            if (!Zc) {
              var a = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: (globalThis.navigator?.language ?? "C").replace("-", "_") + ".UTF-8", _: ua }, b;
              for (b in Yc) Yc[b] === void 0 ? delete a[b] : a[b] = Yc[b];
              var d = [];
              for (b in a) d.push(`${b}=${a[b]}`);
              Zc = d;
            }
            return Zc;
          }, Zc, Ia, Ja;
          function qa(a) {
            var b = "i32";
            b.endsWith("*") && (b = "*");
            switch (b) {
              case "i1":
                v[a] = 0;
                break;
              case "i8":
                v[a] = 0;
                break;
              case "i16":
                Ha[a >> 1] = 0;
                break;
              case "i32":
                H[a >> 2] = 0;
                break;
              case "i64":
                J[a >> 3] = BigInt(0);
                break;
              case "float":
                Ia[a >> 2] = 0;
                break;
              case "double":
                Ja[a >> 3] = 0;
                break;
              case "*":
                I[a >> 2] = 0;
                break;
              default:
                Oa(`invalid type for setValue: ${b}`);
            }
          }
          function y(a, b = "i8") {
            b.endsWith("*") && (b = "*");
            switch (b) {
              case "i1":
                return v[a];
              case "i8":
                return v[a];
              case "i16":
                return Ha[a >> 1];
              case "i32":
                return H[a >> 2];
              case "i64":
                return J[a >> 3];
              case "float":
                return Ia[a >> 2];
              case "double":
                return Ja[a >> 3];
              case "*":
                return I[a >> 2];
              default:
                Oa(`invalid type for getValue: ${b}`);
            }
          }
          var ad = (a, b, d, c) => {
            var f = { string: (q) => {
              var n = 0;
              if (q !== null && q !== void 0 && q !== 0) {
                n = l(q) + 1;
                var F = oa(n);
                L(q, E, F, n);
                n = F;
              }
              return n;
            }, array: (q) => {
              var n = oa(q.length);
              v.set(q, n);
              return n;
            } };
            a = k["_" + a];
            var g = [], m = 0;
            if (c) for (var t = 0; t < c.length; t++) {
              var z = f[d[t]];
              z ? (m ||= pa(), g[t] = z(c[t])) : g[t] = c[t];
            }
            d = a(...g);
            return d = (function(q) {
              m && ra(m);
              return b === "string" ? A(q) : b === "boolean" ? !!q : q;
            })(d);
          }, ja = (a) => {
            var b = l(a) + 1, d = fa(b);
            d && L(a, E, d, b);
            return d;
          }, bd = [], cd, la = (a) => {
            cd.delete(Z.get(a));
            Z.set(a, null);
            bd.push(a);
          }, dd = (a) => {
            var b = a.length;
            return [b % 128 | 128, b >> 7, ...a];
          }, ed = { i: 127, p: 127, j: 126, f: 125, d: 124, e: 111 }, fd = (a) => dd(Array.from(a, (b) => ed[b])), ta = (a, b) => {
            if (!cd) {
              cd = /* @__PURE__ */ new WeakMap();
              var d = Z.length;
              if (cd) for (var c = 0; c < 0 + d; c++) {
                var f = Z.get(c);
                f && cd.set(f, c);
              }
            }
            if (d = cd.get(a) || 0) return d;
            d = bd.length ? bd.pop() : Z.grow(1);
            try {
              Z.set(d, a);
            } catch (g) {
              if (!(g instanceof TypeError)) throw g;
              b = Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0, 1, ...dd([1, 96, ...fd(b.slice(1)), ...fd(b[0] === "v" ? "" : b[0])]), 2, 7, 1, 1, 101, 1, 102, 0, 0, 7, 5, 1, 1, 102, 0, 0);
              b = new WebAssembly.Module(b);
              b = new WebAssembly.Instance(
                b,
                { e: { f: a } }
              ).exports.f;
              Z.set(d, b);
            }
            cd.set(a, d);
            return d;
          };
          Q.length = 4096;
          Vb(M, "/");
          W("/tmp");
          W("/home");
          W("/home/web_user");
          (function() {
            W("/dev");
            qb(259, { read: () => 0, write: (c, f, g, m) => m, fb: () => 0 });
            Yb("/dev/null", 259);
            mb(1280, yb);
            mb(1536, zb);
            Yb("/dev/tty", 1280);
            Yb("/dev/tty1", 1536);
            var a = new Uint8Array(1024), b = 0, d = () => {
              b || (Bb(a), b = a.byteLength);
              return a[--b];
            };
            X("random", d);
            X("urandom", d);
            W("/dev/shm");
            W("/dev/shm/tmp");
          })();
          (function() {
            W("/proc");
            var a = W("/proc/self");
            W("/proc/self/fd");
            Vb({ kb() {
              var b = gb(a, "fd", 16895, 73);
              b.Ta = { fb: M.Ta.fb };
              b.Ua = { ub(d, c) {
                d = +c;
                var f = R(d);
                d = { parent: null, kb: { $b: "fake" }, Ua: { nb: () => f.path }, id: d + 1 };
                return d.parent = d;
              }, Qb() {
                return Array.from(Eb.entries()).filter(([, d]) => d).map(([d]) => d.toString());
              } };
              return b;
            } }, "/proc/self/fd");
          })();
          k.noExitRuntime && (Wa = k.noExitRuntime);
          k.print && (Ba = k.print);
          k.printErr && (C = k.printErr);
          k.wasmBinary && (Ca = k.wasmBinary);
          k.thisProgram && (ua = k.thisProgram);
          var gd = k.preInit;
          if (gd) for (typeof gd === "function" && (k.preInit = gd = [gd]); gd.length > 0; ) gd.shift()();
          k.stackSave = () => pa();
          k.stackRestore = (a) => ra(a);
          k.stackAlloc = (a) => oa(a);
          k.cwrap = (a, b, d, c) => {
            var f = !d || d.every((g) => g === "number" || g === "boolean");
            return b !== "string" && f && !c ? k["_" + a] : (...g) => ad(a, b, d, g);
          };
          k.addFunction = ta;
          k.removeFunction = la;
          k.UTF8ToString = A;
          k.lengthBytesUTF8 = l;
          k.stringToNewUTF8 = ja;
          k.writeArrayToMemory = (a, b) => {
            v.set(a, b);
          };
          var fa, ha, ib, hd, ra, oa, pa, Ga, Z, jd = {
            a: (a, b, d, c) => Oa(`Assertion failed: ${A(a)}, at: ` + [b ? A(b) : "unknown filename", d, c ? A(c) : "unknown function"]),
            i: function(a, b) {
              try {
                return a = A(a), cc(a, b), 0;
              } catch (d) {
                if (typeof Y === "undefined" || d.name !== "ErrnoError") throw d;
                return -d.Wa;
              }
            },
            D: function(a, b, d) {
              try {
                b = A(b);
                b = Oc(a, b);
                if (d & -8) return -28;
                var c = B(b, { pb: true }).node;
                if (!c) return -44;
                a = "";
                d & 4 && (a += "r");
                d & 2 && (a += "w");
                d & 1 && (a += "x");
                return a && Ob(c, a) ? -2 : 0;
              } catch (f) {
                if (typeof Y === "undefined" || f.name !== "ErrnoError") throw f;
                return -f.Wa;
              }
            },
            j: function(a, b) {
              try {
                var d = R(a);
                bc(d, d.node, b);
                return 0;
              } catch (c) {
                if (typeof Y === "undefined" || c.name !== "ErrnoError") throw c;
                return -c.Wa;
              }
            },
            h: function(a) {
              try {
                var b = R(a);
                Ub(b, b.node, { timestamp: Date.now(), Ub: false });
                return 0;
              } catch (d) {
                if (typeof Y === "undefined" || d.name !== "ErrnoError") throw d;
                return -d.Wa;
              }
            },
            b: function(a, b, d) {
              Qc = d;
              try {
                var c = R(a);
                switch (b) {
                  case 0:
                    var f = Rc();
                    if (f < 0) break;
                    for (; Eb[f]; ) f++;
                    return Tb(c, f).lb;
                  case 1:
                  case 2:
                    return 0;
                  case 3:
                    return c.flags;
                  case 4:
                    return f = Rc(), c.flags = c.flags & -289793 | f & 289792, 0;
                  case 12:
                    return f = Rc(), Ha[f + 0 >> 1] = 2, 0;
                  case 13:
                  case 14:
                    return 0;
                }
                return -28;
              } catch (g) {
                if (typeof Y === "undefined" || g.name !== "ErrnoError") throw g;
                return -g.Wa;
              }
            },
            g: function(a, b) {
              try {
                var d = R(a), c = d.node, f = d.Ta.cb;
                a = f ? d : c;
                f ??= c.Ua.cb;
                Rb(f);
                var g = f(a);
                return Pc(b, g);
              } catch (m) {
                if (typeof Y === "undefined" || m.name !== "ErrnoError") throw m;
                return -m.Wa;
              }
            },
            J: function(a, b) {
              b = b < -9007199254740992 || b > 9007199254740992 ? NaN : Number(b);
              try {
                if (isNaN(b)) return -22;
                var d = R(a);
                if (b < 0 || (d.flags & 2097155) === 0) throw new O(28);
                dc(
                  d,
                  d.node,
                  b
                );
                return 0;
              } catch (c) {
                if (typeof Y === "undefined" || c.name !== "ErrnoError") throw c;
                return -c.Wa;
              }
            },
            I: function(a, b) {
              try {
                if (!b) return -28;
                var d = l("/") + 1;
                if (b < d) return -68;
                L("/", E, a, b);
                return d;
              } catch (c) {
                if (typeof Y === "undefined" || c.name !== "ErrnoError") throw c;
                return -c.Wa;
              }
            },
            F: () => 0,
            M: function(a, b) {
              try {
                return a = A(a), Pc(b, ac(a, true));
              } catch (d) {
                if (typeof Y === "undefined" || d.name !== "ErrnoError") throw d;
                return -d.Wa;
              }
            },
            C: function(a, b, d) {
              try {
                return b = A(b), b = Oc(a, b), W(b, d & -19), 0;
              } catch (c) {
                if (typeof Y === "undefined" || c.name !== "ErrnoError") throw c;
                return -c.Wa;
              }
            },
            L: function(a, b, d, c) {
              try {
                b = A(b);
                var f = c & 256;
                b = Oc(a, b, c & 4096);
                return Pc(d, f ? ac(b, true) : ac(b));
              } catch (g) {
                if (typeof Y === "undefined" || g.name !== "ErrnoError") throw g;
                return -g.Wa;
              }
            },
            x: function(a, b, d, c) {
              Qc = c;
              try {
                b = A(b);
                b = Oc(a, b);
                var f = c ? Rc() : 0;
                d & 64 && (f &= -19);
                return fc(b, d, f).lb;
              } catch (g) {
                if (typeof Y === "undefined" || g.name !== "ErrnoError") throw g;
                return -g.Wa;
              }
            },
            s: function(a, b, d, c) {
              try {
                b = A(b);
                b = Oc(a, b);
                if (c <= 0) return -28;
                var f = B(b).node;
                if (!f) throw new O(44);
                if (!f.Ua.nb) throw new O(28);
                var g = f.Ua.nb(f);
                var m = Math.min(c, l(g)), t = v[d + m];
                L(g, E, d, c + 1);
                v[d + m] = t;
                return m;
              } catch (z) {
                if (typeof Y === "undefined" || z.name !== "ErrnoError") throw z;
                return -z.Wa;
              }
            },
            r: function(a) {
              try {
                return a = A(a), $b(a), 0;
              } catch (b) {
                if (typeof Y === "undefined" || b.name !== "ErrnoError") throw b;
                return -b.Wa;
              }
            },
            N: function(a, b) {
              try {
                return a = A(a), Pc(b, ac(a));
              } catch (d) {
                if (typeof Y === "undefined" || d.name !== "ErrnoError") throw d;
                return -d.Wa;
              }
            },
            o: function(a, b, d) {
              try {
                b = A(b);
                b = Oc(a, b);
                if (d) if (d === 512) $b(b);
                else return -28;
                else sa(b);
                return 0;
              } catch (c) {
                if (typeof Y === "undefined" || c.name !== "ErrnoError") throw c;
                return -c.Wa;
              }
            },
            n: function(a, b, d, c) {
              try {
                c &= 256;
                b = A(b);
                b = Oc(a, b, true);
                var f = Date.now();
                if (d) {
                  let t2 = function(z) {
                    var q = H[z + 8 >> 2];
                    return q == 1073741823 ? f : q == 1073741822 ? null : (I[z >> 2] + H[z + 4 >> 2] * 4294967296) * 1e3 + Math.floor(q / 1e6);
                  };
                  var t = t2;
                  var g = t2(d);
                  var m = t2(d + 16);
                } else m = g = f;
                (m ?? g) !== null && ec(b, g, m, c);
                return 0;
              } catch (t2) {
                if (typeof Y === "undefined" || t2.name !== "ErrnoError") throw t2;
                return -t2.Wa;
              }
            },
            w: () => Oa(""),
            v: () => {
              Wa = false;
              Sc = 0;
            },
            A: function(a, b) {
              a = a < -9007199254740992 || a > 9007199254740992 ? NaN : Number(a);
              a = new Date(a * 1e3);
              if (isNaN(a.getTime())) return 1;
              H[b >> 2] = a.getSeconds();
              H[b + 4 >> 2] = a.getMinutes();
              H[b + 8 >> 2] = a.getHours();
              H[b + 12 >> 2] = a.getDate();
              H[b + 16 >> 2] = a.getMonth();
              H[b + 20 >> 2] = a.getFullYear() - 1900;
              H[b + 24 >> 2] = a.getDay();
              var d = a.getFullYear();
              H[b + 28 >> 2] = (d % 4 !== 0 || d % 100 === 0 && d % 400 !== 0 ? Uc : Tc)[a.getMonth()] + a.getDate() - 1 | 0;
              H[b + 36 >> 2] = -(a.getTimezoneOffset() * 60);
              d = new Date(a.getFullYear(), 6, 1).getTimezoneOffset();
              var c = new Date(a.getFullYear(), 0, 1).getTimezoneOffset();
              H[b + 32 >> 2] = (d != c && a.getTimezoneOffset() == Math.min(c, d)) | 0;
              return 0;
            },
            y: function(a, b, d, c, f, g, m) {
              f = f < -9007199254740992 || f > 9007199254740992 ? NaN : Number(f);
              try {
                var t = R(c);
                if (b & 2 && !(d & 2) && (t.flags & 2097155) !== 2) throw new O(2);
                if ((t.flags & 2097155) === 1) throw new O(2);
                if (!t.Ta.Ab) throw new O(43);
                if (!a) throw new O(28);
                var z = t.Ta.Ab(t, a, f, b, d);
                var q = z.Fc;
                H[g >> 2] = z.bc;
                I[m >> 2] = q;
                return 0;
              } catch (n) {
                if (typeof Y === "undefined" || n.name !== "ErrnoError") throw n;
                return -n.Wa;
              }
            },
            z: function(a, b, d, c, f, g) {
              g = g < -9007199254740992 || g > 9007199254740992 ? NaN : Number(g);
              try {
                var m = R(f);
                if (d & 2) {
                  if ((m.node.mode & 61440) !== 32768) throw new O(43);
                  c & 2 || m.Ta.Bb && m.Ta.Bb(m, E.subarray(a, a + b), g, b, c);
                }
              } catch (t) {
                if (typeof Y === "undefined" || t.name !== "ErrnoError") throw t;
                return -t.Wa;
              }
            },
            k: (a, b) => {
              Xc[a] && (clearTimeout(Xc[a].id), delete Xc[a]);
              if (!b) return 0;
              var d = setTimeout(() => {
                delete Xc[a];
                var c = [a, performance.now()], f = hd;
                if (!Da) try {
                  f(...c);
                } catch (g) {
                  Vc(g);
                } finally {
                  if (!(Wa || Sc > 0)) try {
                    Ea = c = Ea, Wc(c);
                  } catch (g) {
                    Vc(g);
                  }
                }
              }, b);
              Xc[a] = { id: d, Sc: b };
              return 0;
            },
            B: (a, b, d, c) => {
              var f = (/* @__PURE__ */ new Date()).getFullYear(), g = new Date(f, 0, 1).getTimezoneOffset();
              f = new Date(f, 6, 1).getTimezoneOffset();
              I[a >> 2] = Math.max(g, f) * 60;
              H[b >> 2] = Number(g != f);
              b = (m) => {
                var t = Math.abs(m);
                return `UTC${m >= 0 ? "-" : "+"}${String(Math.floor(t / 60)).padStart(2, "0")}${String(t % 60).padStart(2, "0")}`;
              };
              a = b(g);
              b = b(f);
              f < g ? (L(a, E, d, 17), L(b, E, c, 17)) : (L(a, E, c, 17), L(b, E, d, 17));
            },
            d: () => Date.now(),
            p: () => 2147483648,
            c: () => performance.now(),
            l: (a) => {
              var b = E.length;
              a >>>= 0;
              if (a > 2147483648) return false;
              for (var d = 1; d <= 4; d *= 2) {
                var c = b * (1 + 0.2 / d);
                c = Math.min(c, a + 100663296);
                a: {
                  c = (Math.min(2147483648, Math.ceil(Math.max(a, c) / 65536) * 65536) - Ga.buffer.byteLength + 65535) / 65536 | 0;
                  try {
                    Ga.grow(c);
                    Fa();
                    var f = 1;
                    break a;
                  } catch (g) {
                  }
                  f = void 0;
                }
                if (f) return true;
              }
              return false;
            },
            G: (a, b) => {
              var d = 0, c = 0, f;
              for (f of $c()) {
                var g = b + d;
                I[a + c >> 2] = g;
                d += L(f, E, g, Infinity) + 1;
                c += 4;
              }
              return 0;
            },
            H: (a, b) => {
              var d = $c();
              I[a >> 2] = d.length;
              a = 0;
              for (var c of d) a += l(c) + 1;
              I[b >> 2] = a;
              return 0;
            },
            e: function(a) {
              try {
                var b = R(a);
                hc(b);
                return 0;
              } catch (d) {
                if (typeof Y === "undefined" || d.name !== "ErrnoError") throw d;
                return d.Wa;
              }
            },
            m: function(a, b) {
              try {
                var d = R(a);
                v[b] = d.bb ? 2 : P(d.mode) ? 3 : (d.mode & 61440) === 40960 ? 7 : 4;
                Ha[b + 2 >> 1] = 0;
                J[b + 8 >> 3] = BigInt(0);
                J[b + 16 >> 3] = BigInt(0);
                return 0;
              } catch (c) {
                if (typeof Y === "undefined" || c.name !== "ErrnoError") throw c;
                return c.Wa;
              }
            },
            t: function(a, b, d, c) {
              try {
                a: {
                  var f = R(a);
                  a = b;
                  for (var g, m = b = 0; m < d; m++) {
                    var t = I[a >> 2], z = I[a + 4 >> 2];
                    a += 8;
                    try {
                      var q = f, n = t, F = z, U = g, ma = v;
                      if (F < 0 || U < 0) throw new O(28);
                      if (q.lb === null) throw new O(8);
                      if ((q.flags & 2097155) === 1) throw new O(8);
                      if (P(q.node.mode)) throw new O(31);
                      if (!q.Ta.read) throw new O(28);
                      var za = typeof U !== "undefined";
                      if (!za) U = q.position;
                      else if (!q.seekable) throw new O(70);
                      var na = q.Ta.read(q, ma, n, F, U);
                      za || (q.position += na);
                      var ca = na;
                    } catch (N) {
                      if (b > 0 && N instanceof O && (N.Wa == 6 || N.Wa == 6)) break;
                      throw N;
                    }
                    if (ca < 0) {
                      var Aa = -1;
                      break a;
                    }
                    b += ca;
                    if (ca < z) break;
                    typeof g !== "undefined" && (g += ca);
                  }
                  Aa = b;
                }
                I[c >> 2] = Aa;
                return 0;
              } catch (N) {
                if (typeof Y === "undefined" || N.name !== "ErrnoError") throw N;
                return N.Wa;
              }
            },
            E: function(a, b, d, c) {
              b = b < -9007199254740992 || b > 9007199254740992 ? NaN : Number(b);
              try {
                if (isNaN(b)) return 22;
                var f = R(a);
                ic(f, b, d);
                J[c >> 3] = BigInt(f.position);
                f.Mb && !b && d === 0 && (f.Mb = null);
                return 0;
              } catch (g) {
                if (typeof Y === "undefined" || g.name !== "ErrnoError") throw g;
                return g.Wa;
              }
            },
            K: function(a) {
              try {
                var b = R(a);
                return b.Ta?.tb?.(b);
              } catch (d) {
                if (typeof Y === "undefined" || d.name !== "ErrnoError") throw d;
                return d.Wa;
              }
            },
            q: function(a, b, d, c) {
              try {
                var f = R(a);
                a = b;
                if (d == 1) var g = jc(f, v, I[a >> 2], I[a + 4 >> 2]);
                else {
                  for (var m = b = 0, t = a; m < d; m++, t += 8) b += I[t + 4 >> 2];
                  var z = new Uint8Array(b);
                  for (m = t = 0; m < d; m++, a += 8) {
                    var q = I[a >> 2], n = I[a + 4 >> 2];
                    z.set(
                      E.subarray(q, q + n),
                      t
                    );
                    t += n;
                  }
                  g = jc(f, z, 0, b);
                }
                I[c >> 2] = g;
                return 0;
              } catch (F) {
                if (typeof Y === "undefined" || F.name !== "ErrnoError") throw F;
                return F.Wa;
              }
            },
            u: Wc,
            f: function(a) {
              console.warn("sql.js: legacy function " + A(a) + "() is deprecated and will be disabled by default in the next major version. Initialize with useOldExtensionFunctions: false to use native SQLite functions. See https://github.com/sql-js/sql.js/pull/647");
            }
          };
          async function kd() {
            Ka();
            var a = k.setStatus;
            a && (a("Running..."), await new Promise((b) => setTimeout(b, 1)), setTimeout(a, 1, ""));
            Da || (k.noFSInit || Gb || kc(), ld.P(), Hb = false, k.onRuntimeInitialized?.(), Ma());
          }
          var ld;
          (async function() {
            function a(c) {
              c = ld = c.exports;
              k._sqlite3_memory_used = c.R;
              k._sqlite3_free = c.S;
              k._sqlite3_value_text = c.T;
              k._sqlite3_prepare_v2 = c.U;
              k._sqlite3_step = c.V;
              k._sqlite3_reset = c.W;
              k._sqlite3_exec = c.X;
              k._sqlite3_finalize = c.Y;
              k._sqlite3_column_name = c.Z;
              k._sqlite3_column_text = c._;
              k._sqlite3_column_type = c.$;
              k._sqlite3_errmsg = c.aa;
              k._sqlite3_backup_init = c.ba;
              k._sqlite3_backup_step = c.ca;
              k._sqlite3_backup_finish = c.da;
              k._sqlite3_clear_bindings = c.ea;
              k._sqlite3_value_blob = c.fa;
              k._sqlite3_value_bytes = c.ga;
              k._sqlite3_value_double = c.ha;
              k._sqlite3_value_int = c.ia;
              k._sqlite3_value_type = c.ja;
              k._sqlite3_result_blob = c.ka;
              k._sqlite3_result_double = c.la;
              k._sqlite3_result_error = c.ma;
              k._sqlite3_result_int = c.na;
              k._sqlite3_result_int64 = c.oa;
              k._sqlite3_result_null = c.pa;
              k._sqlite3_result_text = c.qa;
              k._sqlite3_aggregate_context = c.ra;
              k._sqlite3_column_count = c.sa;
              k._sqlite3_data_count = c.ta;
              k._sqlite3_column_blob = c.ua;
              k._sqlite3_column_bytes = c.va;
              k._sqlite3_column_double = c.wa;
              k._sqlite3_bind_blob = c.xa;
              k._sqlite3_bind_double = c.ya;
              k._sqlite3_bind_int = c.za;
              k._sqlite3_bind_int64 = c.Aa;
              k._sqlite3_bind_text = c.Ba;
              k._sqlite3_bind_parameter_index = c.Ca;
              k._sqlite3_sql = c.Da;
              k._sqlite3_normalized_sql = c.Ea;
              k._sqlite3_changes = c.Fa;
              k._sqlite3_close_v2 = c.Ga;
              k._sqlite3_create_function_v2 = c.Ha;
              k._sqlite3_update_hook = c.Ia;
              k._sqlite3_extended_errcode = c.Ja;
              k._sqlite3_open = c.Ka;
              fa = k._malloc = c.La;
              ha = k._free = c.Ma;
              k._RegisterExtensionFunctions = c.Na;
              ib = c.Oa;
              hd = c.Pa;
              ra = c.Qa;
              oa = c.Ra;
              pa = c.Sa;
              Ga = c.O;
              Z = c.Q;
              Fa();
              return ld;
            }
            var b = { a: jd }, d = k.instantiateWasm;
            if (d) return new Promise((c) => {
              d(b, (f) => c(a(f)));
            });
            Qa ??= k.locateFile ? k.locateFile("sql-wasm-browser.wasm", wa) : wa + "sql-wasm-browser.wasm";
            return (function(c) {
              return a(c.instance);
            })(await Ua(b));
          })().then(() => kd());
          return Module;
        });
        return initSqlJsPromise;
      };
      if (typeof exports === "object" && typeof module === "object") {
        module.exports = initSqlJs2;
        module.exports.default = initSqlJs2;
      } else if (typeof define === "function" && define["amd"]) {
        define([], function() {
          return initSqlJs2;
        });
      } else if (typeof exports === "object") {
        exports["Module"] = initSqlJs2;
      }
    }
  });

  // src/browser/service-worker.ts
  var import_sql = __toESM(require_sql_wasm_browser(), 1);

  // node_modules/hono/dist/http-exception.js
  var HTTPException = class extends Error {
    res;
    status;
    constructor(status = 500, options) {
      super(options?.message, { cause: options?.cause });
      this.res = options?.res;
      this.status = status;
    }
    getResponse() {
      if (this.res) return new Response(this.res.body, {
        status: this.status,
        headers: this.res.headers
      });
      return new Response(this.message, { status: this.status });
    }
  };

  // node_modules/hono/dist/request/constants.js
  var GET_MATCH_RESULT = /* @__PURE__ */ Symbol();

  // node_modules/hono/dist/utils/buffer.js
  var bufferToFormData = (arrayBuffer, contentType) => {
    return new Response(arrayBuffer, { headers: { "Content-Type": contentType.replace(/^[^;]+/, (mediaType) => mediaType.toLowerCase()) } }).formData();
  };

  // node_modules/hono/dist/utils/body.js
  var MAX_NESTED_OBJECTS = 1e4;
  var isRawRequest = (request) => "headers" in request;
  var parseBody = async (request, options = /* @__PURE__ */ Object.create(null)) => {
    const { all = false, dot = false } = options;
    const mediaType = (isRawRequest(request) ? request.headers : request.raw.headers).get("Content-Type")?.split(";")[0].trim().toLowerCase();
    if (mediaType === "multipart/form-data" || mediaType === "application/x-www-form-urlencoded") return parseFormData(request, {
      all,
      dot
    });
    return {};
  };
  async function parseFormData(request, options) {
    if (!isRawRequest(request) && request.bodyCache.formData) return convertFormDataToBodyData(await request.bodyCache.formData, options);
    const headers = isRawRequest(request) ? request.headers : request.raw.headers;
    const arrayBuffer = await request.arrayBuffer();
    const formDataPromise = bufferToFormData(arrayBuffer, headers.get("Content-Type") || "");
    if (!isRawRequest(request)) request.bodyCache.formData = formDataPromise;
    const formData = await formDataPromise;
    if (formData) return convertFormDataToBodyData(formData, options);
    return {};
  }
  function convertFormDataToBodyData(formData, options) {
    const form = /* @__PURE__ */ Object.create(null);
    const nestingState = { count: 0 };
    formData.forEach((value, key) => {
      if (!(options.all || key.endsWith("[]"))) form[key] = value;
      else handleParsingAllValues(form, key, value);
    });
    if (options.dot) Object.entries(form).forEach(([key, value]) => {
      if (key.includes(".")) {
        handleParsingNestedValues(form, key, value, nestingState);
        delete form[key];
      }
    });
    return form;
  }
  var handleParsingAllValues = (form, key, value) => {
    if (form[key] !== void 0) {
      if (Array.isArray(form[key])) form[key].push(value);
      else form[key] = [form[key], value];
    } else if (!key.endsWith("[]")) form[key] = value;
    else form[key] = [value];
  };
  var handleParsingNestedValues = (form, key, value, state) => {
    if (/(?:^|\.)(?:__proto__|constructor\.prototype)\./.test(key)) return;
    let nestedForm = form;
    const keys = key.split(".", 34);
    if (keys.length > 33) throwNestingLimitExceeded();
    keys.forEach((key2, index) => {
      if (index === keys.length - 1) nestedForm[key2] = value;
      else {
        if (!nestedForm[key2] || typeof nestedForm[key2] !== "object" || Array.isArray(nestedForm[key2]) || nestedForm[key2] instanceof File) {
          if (state.count++ >= MAX_NESTED_OBJECTS) throwNestingLimitExceeded();
          nestedForm[key2] = /* @__PURE__ */ Object.create(null);
        }
        nestedForm = nestedForm[key2];
      }
    });
  };
  var throwNestingLimitExceeded = () => {
    throw new Error("Nesting limit exceeded");
  };

  // node_modules/hono/dist/utils/url.js
  var splitPath = (path) => {
    const paths = path.split("/");
    if (paths[0] === "") paths.shift();
    return paths;
  };
  var splitRoutingPath = (routePath) => {
    const { groups, path } = extractGroupsFromPath(routePath);
    const paths = splitPath(path);
    return replaceGroupMarks(paths, groups);
  };
  var extractGroupsFromPath = (path) => {
    const groups = [];
    path = path.replace(/\{(?:\{[\d,]+\}|[^}])+\}/g, (match2, index) => {
      const mark = `@${index}`;
      groups.push([mark, match2]);
      return mark;
    });
    return {
      groups,
      path
    };
  };
  var replaceGroupMarks = (paths, groups) => {
    for (let i = groups.length - 1; i >= 0; i--) {
      const [mark] = groups[i];
      for (let j = paths.length - 1; j >= 0; j--) if (paths[j].includes(mark)) {
        paths[j] = paths[j].replace(mark, groups[i][1]);
        break;
      }
    }
    return paths;
  };
  var patternCache = {};
  var getPattern = (label, next) => {
    if (label === "*") return "*";
    const match2 = label.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);
    if (match2) {
      const cacheKey = `${label}#${next}`;
      if (!patternCache[cacheKey]) {
        if (match2[2]) patternCache[cacheKey] = next === "" ? [
          cacheKey,
          match2[1],
          new RegExp(`^(?:${match2[2]})(?=/$)`)
        ] : next && next[0] !== ":" && next[0] !== "*" ? [
          cacheKey,
          match2[1],
          new RegExp(`^(?:${match2[2]})(?=/${next})`)
        ] : [
          label,
          match2[1],
          new RegExp(`^(?:${match2[2]})$`)
        ];
        else patternCache[cacheKey] = [
          label,
          match2[1],
          true
        ];
      }
      return patternCache[cacheKey];
    }
    return null;
  };
  var tryDecode = (str, decoder) => {
    try {
      return decoder(str);
    } catch {
      return str.replace(/(?:%[0-9A-Fa-f]{2})+/g, (match2) => {
        try {
          return decoder(match2);
        } catch {
          return match2;
        }
      });
    }
  };
  var decodeURIWithPreservedPercent = (value) => decodeURI(value.includes("%25") ? value.replace(/%25/g, "%2525") : value);
  var getPath = (request) => {
    const url = request.url;
    const start = url.charCodeAt(0) === 47 ? 0 : url.indexOf("/", url.indexOf(":") + 4);
    let i = start;
    for (; i < url.length; i++) {
      const charCode = url.charCodeAt(i);
      if (charCode === 37) {
        const queryIndex = url.indexOf("?", i);
        const hashIndex = url.indexOf("#", i);
        const end = queryIndex === -1 ? hashIndex === -1 ? void 0 : hashIndex : hashIndex === -1 ? queryIndex : Math.min(queryIndex, hashIndex);
        const path = url.slice(start, end);
        const decoded = tryDecode(path, decodeURIWithPreservedPercent);
        if (/%(?![0-9A-Fa-f]{2})/.test(path)) {
          const rewritten = new URL("http://localhost");
          rewritten.pathname = decoded.replace(/[\\\t\n\r]/g, encodeURIComponent);
          if (tryDecode(rewritten.pathname, decodeURIWithPreservedPercent) !== decoded) return tryDecode(path.replace(/%(?![0-9A-Fa-f]{2})/g, "%25"), decodeURIWithPreservedPercent);
        }
        return decoded;
      } else if (charCode === 63 || charCode === 35) break;
    }
    return url.slice(start, i);
  };
  var getPathNoStrict = (request) => {
    const result = getPath(request);
    return result.length > 1 && result.at(-1) === "/" ? result.slice(0, -1) : result;
  };
  var mergePath = (base, sub, ...rest) => {
    if (rest.length) sub = mergePath(sub, ...rest);
    return `${base?.[0] === "/" ? "" : "/"}${base}${sub === "/" ? "" : `${base?.at(-1) === "/" ? "" : "/"}${sub?.[0] === "/" ? sub.slice(1) : sub}`}`;
  };
  var tryDecodeURIComponent = (str) => str.indexOf("%") !== -1 ? tryDecode(str, decodeURIComponent_) : str;
  var _decodeURI = (value) => {
    if (value.indexOf("+") !== -1) value = value.replace(/\+/g, " ");
    return tryDecodeURIComponent(value);
  };
  var _getQueryParam = (url, key, multiple) => {
    const hashIndex = url.indexOf("#", 8);
    if (hashIndex !== -1) url = url.slice(0, hashIndex);
    let encoded;
    if (!multiple && key && !/[%+&=]/.test(key)) {
      const queryIndex = url.indexOf("?", 8);
      let keyIndex2 = queryIndex;
      if (keyIndex2 === -1) return;
      if (!url.startsWith(key, keyIndex2 + 1)) keyIndex2 = url.indexOf(`&${key}`, keyIndex2 + 1);
      while (keyIndex2 !== -1) {
        const trailingKeyCode = url.charCodeAt(keyIndex2 + key.length + 1);
        if (trailingKeyCode === 61 || trailingKeyCode === 38 || isNaN(trailingKeyCode)) {
          if (keyIndex2 > queryIndex && /(?:^|&)[^=&]*[%+]/.test(url.slice(queryIndex + 1, keyIndex2))) break;
          if (trailingKeyCode === 61) {
            const valueIndex = keyIndex2 + key.length + 2;
            const endIndex = url.indexOf("&", valueIndex);
            return _decodeURI(url.slice(valueIndex, endIndex === -1 ? void 0 : endIndex));
          }
          return "";
        }
        keyIndex2 = url.indexOf(`&${key}`, keyIndex2 + 1);
      }
      encoded = /[%+]/.test(url);
      if (!encoded) return;
    }
    const results = /* @__PURE__ */ Object.create(null);
    encoded ??= /[%+]/.test(url);
    let keyIndex = url.indexOf("?", 8);
    while (keyIndex !== -1) {
      const nextKeyIndex = url.indexOf("&", keyIndex + 1);
      let valueIndex = url.indexOf("=", keyIndex);
      if (valueIndex > nextKeyIndex && nextKeyIndex !== -1) valueIndex = -1;
      let name = url.slice(keyIndex + 1, valueIndex === -1 ? nextKeyIndex === -1 ? void 0 : nextKeyIndex : valueIndex);
      if (encoded) name = _decodeURI(name);
      keyIndex = nextKeyIndex;
      if (name === "") continue;
      let value;
      if (valueIndex === -1) value = "";
      else {
        value = url.slice(valueIndex + 1, nextKeyIndex === -1 ? void 0 : nextKeyIndex);
        if (encoded) value = _decodeURI(value);
      }
      if (multiple) {
        if (!(results[name] && Array.isArray(results[name]))) results[name] = [];
        results[name].push(value);
      } else results[name] ??= value;
    }
    return key ? results[key] : results;
  };
  var getQueryParam = _getQueryParam;
  var getQueryParams = (url, key) => {
    return _getQueryParam(url, key, true);
  };
  var decodeURIComponent_ = decodeURIComponent;

  // node_modules/hono/dist/request.js
  var utf8TextRegex = /^(?:text\/|application\/(?:[\w.-]+\+)?json|application\/x-www-form-urlencoded)(?!.*charset=(?!utf-?8\b))/i;
  var HonoRequest = class {
    raw;
    #validatedData;
    #matchResult;
    routeIndex = 0;
    path;
    bodyCache = {};
    constructor(request, path = "/", matchResult = [[]]) {
      this.raw = request;
      this.path = path;
      this.#matchResult = matchResult;
    }
    param(key) {
      return key ? this.#getDecodedParam(key) : this.#getAllDecodedParams();
    }
    #getDecodedParam(key) {
      const paramKey = this.#matchResult[0][this.routeIndex]?.[1][key];
      const param = this.#getParamValue(paramKey);
      return param && tryDecodeURIComponent(param);
    }
    #getAllDecodedParams() {
      const decoded = {};
      const keys = Object.keys(this.#matchResult[0][this.routeIndex]?.[1] ?? {});
      for (const key of keys) {
        const value = this.#getParamValue(this.#matchResult[0][this.routeIndex][1][key]);
        if (value !== void 0) decoded[key] = tryDecodeURIComponent(value);
      }
      return decoded;
    }
    #getParamValue(paramKey) {
      return this.#matchResult[1] ? this.#matchResult[1][paramKey] : paramKey;
    }
    query(key) {
      return getQueryParam(this.url, key);
    }
    queries(key) {
      return getQueryParams(this.url, key);
    }
    header(name) {
      if (name) return this.raw.headers.get(name) ?? void 0;
      const headerData = /* @__PURE__ */ Object.create(null);
      this.raw.headers.forEach((value, key) => {
        headerData[key] = value;
      });
      return headerData;
    }
    async parseBody(options) {
      return parseBody(this, options);
    }
    #cachedBody = (key) => {
      const { bodyCache, raw: raw2 } = this;
      const cached = bodyCache[key];
      if (cached) return cached;
      const contentType = raw2.headers.get("content-type");
      if (key === "text") return bodyCache.text ??= !bodyCache.arrayBuffer && contentType && utf8TextRegex.test(contentType) ? raw2.text() : this.#cachedBody("arrayBuffer").then((buffer) => new TextDecoder().decode(buffer));
      const bytes = bodyCache.arrayBuffer ??= bodyCache.text ? bodyCache.text.then((text) => new TextEncoder().encode(text).buffer) : raw2.arrayBuffer();
      if (key === "arrayBuffer") return bytes;
      return bodyCache[key] ??= bytes.then((buffer) => new Response(buffer, { headers: contentType ? { "Content-Type": contentType } : void 0 })[key]());
    };
    json() {
      return this.#cachedBody("text").then((text) => JSON.parse(text));
    }
    text() {
      return this.#cachedBody("text");
    }
    arrayBuffer() {
      return this.#cachedBody("arrayBuffer");
    }
    bytes() {
      return this.#cachedBody("arrayBuffer").then((buffer) => new Uint8Array(buffer));
    }
    blob() {
      return this.#cachedBody("blob");
    }
    formData() {
      return this.#cachedBody("formData");
    }
    addValidatedData(target, data) {
      (this.#validatedData ??= {})[target] = data;
    }
    valid(target) {
      return this.#validatedData?.[target];
    }
    get url() {
      return this.raw.url;
    }
    get method() {
      return this.raw.method;
    }
    get [GET_MATCH_RESULT]() {
      return this.#matchResult;
    }
  };

  // node_modules/hono/dist/utils/html.js
  var HtmlEscapedCallbackPhase = {
    Stringify: 1,
    BeforeStream: 2,
    Stream: 3
  };
  var raw = (value, callbacks) => {
    const escapedString = new String(value);
    escapedString.isEscaped = true;
    escapedString.callbacks = callbacks;
    return escapedString;
  };
  var resolveCallback = async (str, phase, preserveCallbacks, context, buffer) => {
    if (typeof str === "object" && !(str instanceof String)) {
      if (!(str instanceof Promise)) str = str.toString();
      if (str instanceof Promise) str = await str;
    }
    const callbacks = str.callbacks;
    if (!callbacks?.length) return Promise.resolve(str);
    if (buffer) buffer[0] += str;
    else buffer = [str];
    const resStr = Promise.all(callbacks.map((c) => c({
      phase,
      buffer,
      context
    }))).then((res) => Promise.all(res.filter(Boolean).map((str2) => resolveCallback(str2, phase, false, context, buffer))).then(() => buffer[0]));
    if (preserveCallbacks) return raw(await resStr, callbacks);
    else return resStr;
  };

  // node_modules/hono/dist/context.js
  var TEXT_PLAIN = "text/plain; charset=UTF-8";
  var setDefaultContentType = (contentType, headers) => {
    return {
      "Content-Type": contentType,
      ...headers
    };
  };
  var createResponseInstance = (body, init) => new Response(body, init);
  var Context = class {
    #rawRequest;
    #req;
    errorHandler;
    env = {};
    #var;
    finalized = false;
    error;
    #status;
    #executionCtx;
    #res;
    #layout;
    #renderer;
    #notFoundHandler;
    #preparedHeaders;
    #matchResult;
    #path;
    constructor(req, options) {
      this.#rawRequest = req;
      if (options) {
        this.#executionCtx = options.executionCtx;
        this.env = options.env;
        this.#notFoundHandler = options.notFoundHandler;
        this.errorHandler = options.errorHandler;
        this.#path = options.path;
        this.#matchResult = options.matchResult;
      }
    }
    get req() {
      this.#req ??= new HonoRequest(this.#rawRequest, this.#path, this.#matchResult);
      return this.#req;
    }
    get event() {
      if (this.#executionCtx && "respondWith" in this.#executionCtx) return this.#executionCtx;
      else throw Error("This context has no FetchEvent");
    }
    get executionCtx() {
      if (this.#executionCtx) return this.#executionCtx;
      else throw Error("This context has no ExecutionContext");
    }
    get res() {
      return this.#res ||= createResponseInstance(null, { headers: this.#preparedHeaders ??= new Headers() });
    }
    set res(_res) {
      if (this.#res && _res) {
        _res = createResponseInstance(_res.body, _res);
        for (const [k, v] of this.#res.headers.entries()) {
          if (k === "content-type") continue;
          if (k === "set-cookie") {
            const cookies = this.#res.headers.getSetCookie();
            _res.headers.delete("set-cookie");
            for (const cookie of cookies) _res.headers.append("set-cookie", cookie);
          } else _res.headers.set(k, v);
        }
      }
      this.#res = _res;
      this.finalized = true;
    }
    get render() {
      return (...args) => {
        this.#renderer ??= (content) => this.html(content);
        return this.#renderer(...args);
      };
    }
    get setLayout() {
      return (layout) => this.#layout = layout;
    }
    get getLayout() {
      return () => this.#layout;
    }
    get setRenderer() {
      return (renderer) => {
        this.#renderer = renderer;
      };
    }
    get header() {
      return (name, value, options) => {
        if (this.finalized && !this.#res.bodyUsed) this.#res = createResponseInstance(this.#res.body, this.#res);
        const headers = this.#res ? this.#res.headers : this.#preparedHeaders ??= new Headers();
        if (value === void 0) headers.delete(name);
        else if (options?.append) headers.append(name, value);
        else headers.set(name, value);
      };
    }
    get status() {
      return (status) => {
        this.#status = status;
      };
    }
    get set() {
      return (key, value) => {
        this.#var ??= /* @__PURE__ */ new Map();
        this.#var.set(key, value);
      };
    }
    get get() {
      return (key) => {
        return this.#var ? this.#var.get(key) : void 0;
      };
    }
    get var() {
      if (!this.#var) return {};
      return Object.fromEntries(this.#var);
    }
    #newResponse(data, arg, headers) {
      let responseHeaders = this.#res ? new Headers(this.#res.headers) : this.#preparedHeaders;
      if (typeof arg === "object" && arg.headers) {
        responseHeaders ??= new Headers();
        for (const [key, value] of new Headers(arg.headers)) if (key === "set-cookie") responseHeaders.append(key, value);
        else responseHeaders.set(key, value);
      }
      if (headers) {
        if (!responseHeaders) {
          let count = 0;
          for (const k in headers) if (++count > 1 || typeof headers[k] !== "string") {
            responseHeaders = new Headers();
            break;
          }
        }
        if (responseHeaders) for (const k in headers) {
          const v = headers[k];
          if (typeof v === "string") responseHeaders.set(k, v);
          else {
            responseHeaders.delete(k);
            for (const v2 of v) responseHeaders.append(k, v2);
          }
        }
      }
      const status = typeof arg === "number" ? arg : arg?.status ?? this.#status;
      return createResponseInstance(data, {
        status,
        headers: responseHeaders ?? headers
      });
    }
    get newResponse() {
      return (...args) => this.#newResponse(...args);
    }
    get body() {
      return (data, arg, headers) => this.#newResponse(data, arg, headers);
    }
    get text() {
      return (text, arg, headers) => {
        return !this.#preparedHeaders && !this.#status && !arg && !headers && !this.finalized ? new Response(text) : this.#newResponse(text, arg, setDefaultContentType(TEXT_PLAIN, headers));
      };
    }
    get json() {
      return (object, arg, headers) => {
        const body = JSON.stringify(object);
        if (body === void 0) throw new TypeError("Value is not JSON serializable");
        return this.#newResponse(body, arg, setDefaultContentType("application/json", headers));
      };
    }
    get html() {
      return (html, arg, headers) => {
        const res = (html2) => this.#newResponse(html2, arg, setDefaultContentType("text/html; charset=UTF-8", headers));
        return typeof html === "object" ? resolveCallback(html, HtmlEscapedCallbackPhase.Stringify, false, {}).then(res) : res(html);
      };
    }
    get redirect() {
      return (location, status) => {
        const locationString = String(location);
        this.header("Location", !/[^\x00-\xFF]/.test(locationString) ? locationString : encodeURI(locationString));
        return this.newResponse(null, status ?? 302);
      };
    }
    get notFound() {
      return () => {
        this.#notFoundHandler ??= () => createResponseInstance();
        return this.#notFoundHandler(this);
      };
    }
  };

  // node_modules/hono/dist/compose.js
  var toError = (err) => err instanceof Error ? err : new Error(typeof err === "string" ? err : void 0, { cause: err });
  var compose = (middleware, onError, onNotFound) => {
    return (context, next) => {
      let index = -1;
      return dispatch(0);
      async function dispatch(i) {
        if (i <= index) throw new Error("next() called multiple times");
        index = i;
        let res;
        let isError = false;
        let handler;
        if (middleware[i]) {
          handler = middleware[i][0][0];
          context.req.routeIndex = i;
        } else handler = i === middleware.length && next || void 0;
        if (handler) try {
          res = await handler(context, () => {
            const routeIndex = context.req.routeIndex;
            return dispatch(i + 1).finally(() => context.req.routeIndex = routeIndex);
          });
        } catch (err) {
          if (onError) {
            const error = toError(err);
            context.error = error;
            res = await onError(error, context);
            isError = true;
          } else throw err;
        }
        else if (context.finalized === false && onNotFound) res = await onNotFound(context);
        if (res && (context.finalized === false || isError)) context.res = res;
        return context;
      }
    };
  };

  // node_modules/hono/dist/router.js
  var METHODS = [
    "get",
    "post",
    "put",
    "delete",
    "options",
    "patch",
    "query"
  ];
  var MESSAGE_MATCHER_IS_ALREADY_BUILT = "Can not add a route since the matcher is already built.";
  var UnsupportedPathError = class extends Error {
  };

  // node_modules/hono/dist/utils/constants.js
  var COMPOSED_HANDLER = "__COMPOSED_HANDLER";
  var HANDLER_PARTS = /* @__PURE__ */ Symbol.for("hono.handlerParts");

  // node_modules/hono/dist/hono-base.js
  var notFoundHandler = (c) => {
    return c.text("404 Not Found", 404);
  };
  var errorHandler = (err, c) => {
    if ("getResponse" in err) {
      const res = err.getResponse();
      return c.newResponse(res.body, res);
    }
    console.error(err);
    return c.text("Internal Server Error", 500);
  };
  var Hono = class Hono2 {
    get;
    post;
    put;
    delete;
    options;
    patch;
    query;
    all;
    on;
    use;
    router;
    getPath;
    _basePath = "/";
    #path = "/";
    routes = [];
    constructor(options = {}) {
      [...METHODS, "all"].forEach((method) => {
        this[method] = (args1, ...args) => {
          const methodName = method.toUpperCase();
          if (typeof args1 === "string") this.#path = args1;
          else this.#addRoute(methodName, this.#path, args1);
          args.forEach((handler) => {
            this.#addRoute(methodName, this.#path, handler);
          });
          return this;
        };
      });
      this.on = (method, path, ...handlers) => {
        for (const p of [path].flat()) {
          this.#path = p;
          for (const m of [method].flat()) {
            const methodName = m.toUpperCase();
            for (const handler of handlers) this.#addRoute(methodName, this.#path, handler);
          }
        }
        return this;
      };
      this.use = (arg1, ...handlers) => {
        if (typeof arg1 === "string") this.#path = arg1;
        else {
          this.#path = "*";
          handlers.unshift(arg1);
        }
        handlers.forEach((handler) => {
          this.#addRoute("ALL", this.#path, handler);
        });
        return this;
      };
      const { strict, ...optionsWithoutStrict } = options;
      Object.assign(this, optionsWithoutStrict);
      this.getPath = strict ?? true ? options.getPath ?? getPath : getPathNoStrict;
    }
    #clone() {
      const clone = new Hono2({
        router: this.router,
        getPath: this.getPath
      });
      clone.errorHandler = this.errorHandler;
      clone.#notFoundHandler = this.#notFoundHandler;
      clone.routes = this.routes;
      return clone;
    }
    #notFoundHandler = notFoundHandler;
    errorHandler = errorHandler;
    route(path, app) {
      const subApp = this.basePath(path);
      app.routes.map((r) => {
        let handler;
        if (app.errorHandler === errorHandler) handler = r.handler;
        else {
          handler = async (c, next) => {
            const writable = c;
            const outer = c.errorHandler;
            writable.errorHandler = app.errorHandler;
            try {
              return (await compose([], app.errorHandler)(c, () => r.handler(c, next))).res;
            } finally {
              writable.errorHandler = outer;
            }
          };
          handler[COMPOSED_HANDLER] = r.handler;
        }
        subApp.#addRoute(r.method, r.path, handler, r.basePath);
      });
      return this;
    }
    basePath(path) {
      const subApp = this.#clone();
      subApp._basePath = mergePath(this._basePath, path);
      return subApp;
    }
    onError = (handler) => {
      this.errorHandler = handler;
      return this;
    };
    notFound = (handler) => {
      this.#notFoundHandler = handler;
      return this;
    };
    #addRoute(method, path, handler, baseRoutePath) {
      const parts = handler[HANDLER_PARTS];
      if (parts) {
        parts.forEach((part) => this.#addRoute(method, path, part, baseRoutePath));
        return;
      }
      path = mergePath(this._basePath, path);
      const r = {
        basePath: baseRoutePath !== void 0 ? mergePath(this._basePath, baseRoutePath) : this._basePath,
        path,
        method,
        handler
      };
      this.router.add(method, path, [handler, r]);
      this.routes.push(r);
    }
    #handleError(err, c) {
      const error = toError(err);
      c.error = error;
      return this.errorHandler(error, c);
    }
    #dispatch(request, executionCtx, env, method) {
      if (method === "HEAD") return (async () => new Response(null, await this.#dispatch(request, executionCtx, env, "GET")))();
      const path = this.getPath(request, { env });
      const matchResult = this.router.match(method, path);
      const c = new Context(request, {
        path,
        matchResult,
        env,
        executionCtx,
        notFoundHandler: this.#notFoundHandler,
        errorHandler: this.errorHandler
      });
      if (matchResult[0].length === 1) {
        let res;
        try {
          res = matchResult[0][0][0][0](c, async () => {
            c.res = await this.#notFoundHandler(c);
          });
        } catch (err) {
          return this.#handleError(err, c);
        }
        return res instanceof Promise ? res.then((resolved) => resolved || (c.finalized ? c.res : this.#notFoundHandler(c))).catch((err) => this.#handleError(err, c)) : res ?? this.#notFoundHandler(c);
      }
      const composed = compose(matchResult[0], this.errorHandler, this.#notFoundHandler);
      return (async () => {
        try {
          const context = await composed(c);
          if (!context.finalized) throw new Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");
          return context.res;
        } catch (err) {
          return this.#handleError(err, c);
        }
      })();
    }
    fetch = (request, ...rest) => {
      return this.#dispatch(request, rest[1], rest[0], request.method);
    };
    request = (input, requestInit, Env, executionCtx) => {
      if (input instanceof Request) return this.fetch(requestInit ? new Request(input, requestInit) : input, Env, executionCtx);
      input = input.toString();
      return this.fetch(new Request(/^https?:\/\//.test(input) ? input : `http://localhost${mergePath("/", input)}`, requestInit), Env, executionCtx);
    };
  };

  // node_modules/hono/dist/router/utils.js
  var createNullObject = () => /* @__PURE__ */ Object.create(null);
  var hasProtoParam = (path) => /\/:__proto__(?!\w)/.test(path);
  var checkOptionalParameter = (path) => {
    if (path.charCodeAt(path.length - 1) !== 63 || !path.includes(":")) return null;
    const segments = path.split("/");
    const results = [];
    let basePath = "";
    segments.forEach((segment) => {
      if (segment !== "" && !/\:/.test(segment)) basePath += "/" + segment;
      else if (/\:/.test(segment)) {
        if (segment.charCodeAt(segment.length - 1) === 63) {
          if (basePath.endsWith("*")) throw new UnsupportedPathError(path);
          if (results.length === 0 && basePath === "") results.push("/");
          else results.push(basePath);
          const optionalSegment = segment.slice(0, -1);
          basePath += "/" + optionalSegment;
          results.push(basePath);
        } else basePath += "/" + segment;
      }
    });
    return results.filter((v, i, a) => a.indexOf(v) === i);
  };

  // node_modules/hono/dist/router/reg-exp-router/matcher.js
  var emptyParam = [];
  function match(method, path) {
    const matchers = this.buildAllMatchers();
    const match2 = ((method2, path2) => {
      const matcher = matchers[method2] || matchers["ALL"];
      const staticMatch = matcher[2][path2];
      if (staticMatch) return staticMatch;
      const match3 = path2.match(matcher[0]);
      if (!match3) return [[], emptyParam];
      const index = match3.indexOf("", 1);
      return [matcher[1][index], match3];
    });
    this.match = match2;
    return match2(method, path);
  }

  // node_modules/hono/dist/router/reg-exp-router/node.js
  var LABEL_REG_EXP_STR = "[^/]+";
  var ONLY_WILDCARD_REG_EXP_STR = "[^]*";
  var PREFIXED_WILDCARD_REG_EXP_STR = "[^/]*";
  var TAIL_WILDCARD_REG_EXP_STR = "(?:|/[^]*)";
  var PATH_ERROR = /* @__PURE__ */ Symbol();
  var regExpMetaChars = /* @__PURE__ */ new Set(".\\+*[^]$()");
  function compareKey(a, b) {
    if (a.length === 1) return b.length === 1 ? a < b ? -1 : 1 : -1;
    if (b.length === 1) return 1;
    if (a === "[^]*" || a === "(?:|/[^]*)") return b === "[^]*" ? -1 : 1;
    else if (b === "[^]*" || b === "(?:|/[^]*)") return -1;
    if (a === "[^/]+") return 1;
    else if (b === "[^/]+") return -1;
    return a.length === b.length ? a < b ? -1 : 1 : b.length - a.length;
  }
  var Node = class Node2 {
    #index;
    #varIndex;
    #children = createNullObject();
    insert(tokens, index, paramMap, context, keys) {
      let node = this;
      for (let i = 0, len = tokens.length; i < len; i++) {
        const token = tokens[i];
        const pattern = token.length === 1 ? token === "*" ? i === len - 1 ? [
          "",
          "",
          ONLY_WILDCARD_REG_EXP_STR
        ] : tokens[i + 1][0] !== "/" ? null : tokens[i - 1] === "/" ? [
          "",
          "",
          LABEL_REG_EXP_STR
        ] : [
          "",
          "",
          PREFIXED_WILDCARD_REG_EXP_STR
        ] : null : token === "/*" ? [
          "",
          "",
          TAIL_WILDCARD_REG_EXP_STR
        ] : token.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);
        let nextNode;
        if (pattern) {
          const name = pattern[1];
          let regexpStr = pattern[2] || "[^/]+";
          if (name && pattern[2]) {
            if (regexpStr.startsWith("^")) throw PATH_ERROR;
            if (new RegExp(regexpStr).test("")) throw PATH_ERROR;
            regexpStr = regexpStr.replace(/^\((?!\?)(?=[^)]+\)$)/, "(?:");
            if (/\((?!\?:)/.test(regexpStr)) throw PATH_ERROR;
            if (regexpStr.length === 1 && regExpMetaChars.has(regexpStr)) throw PATH_ERROR;
          }
          keys.push(regexpStr);
          nextNode = node.#children[regexpStr];
          if (!nextNode) {
            if (regexpStr !== "[^]*" && (regexpStr !== "(?:|/[^]*)" || node.#children["[^/]*"])) {
              for (const k in node.#children) if ((regexpStr.length > 1 || k.length > 1) && k !== "[^]*" && (k !== "(?:|/[^]*)" || regexpStr === "[^/]*")) throw PATH_ERROR;
            }
            nextNode = node.#children[regexpStr] = new Node2();
          }
          if (name !== "") {
            nextNode.#varIndex ??= context.varIndex++;
            paramMap.push([name, nextNode.#varIndex]);
          }
        } else {
          keys.push(token);
          nextNode = node.#children[token];
          if (!nextNode) {
            for (const k in node.#children) if (k.length > 1 && k !== "[^]*" && k !== "(?:|/[^]*)") throw PATH_ERROR;
            nextNode = node.#children[token] = new Node2();
          }
        }
        node = nextNode;
      }
      if (node.#index !== void 0) throw PATH_ERROR;
      node.#index = index;
    }
    buildRegExpStr() {
      const strList = Object.keys(this.#children).sort(compareKey).map((k) => {
        const c = this.#children[k];
        const childStr = c.buildRegExpStr();
        return childStr === "" ? "" : (typeof c.#varIndex === "number" ? `(${k})@${c.#varIndex}` : regExpMetaChars.has(k) ? `\\${k}` : k) + childStr;
      }).filter(Boolean);
      if (typeof this.#index === "number" && this.#index !== -1) strList.unshift(`#${this.#index}`);
      if (strList.length === 0) return "";
      if (strList.length === 1) return strList[0];
      return "(?:" + strList.join("|") + ")";
    }
  };

  // node_modules/hono/dist/router/reg-exp-router/trie.js
  var Trie = class {
    #context = { varIndex: 0 };
    #root = new Node();
    #index = 0;
    paths = createNullObject();
    insert(path, isStatic) {
      const keys = [];
      if (isStatic) {
        this.#root.insert(path.split(""), -1, [], this.#context, keys);
        this.paths[path] = [
          -1,
          [],
          keys
        ];
        return;
      }
      const paramAssoc = [];
      const groups = [];
      let markedPath = path;
      for (let i = 0; ; ) {
        let replaced = false;
        markedPath = markedPath.replace(/\{(?:\{[\d,]+\}|[^}])+\}/g, (m) => {
          const mark = `@\\${i}`;
          groups[i] = [mark, m];
          i++;
          replaced = true;
          return mark;
        });
        if (!replaced) break;
      }
      const tokens = markedPath.match(/(?::[^\/]+)|(?:\/\*$)|./gs) || [];
      for (let i = groups.length - 1; i >= 0; i--) {
        const [mark] = groups[i];
        for (let j = tokens.length - 1; j >= 0; j--) if (tokens[j].indexOf(mark) !== -1) {
          tokens[j] = tokens[j].replace(mark, groups[i][1]);
          break;
        }
      }
      this.#root.insert(tokens, this.#index, paramAssoc, this.#context, keys);
      this.paths[path] = [
        this.#index++,
        paramAssoc,
        keys
      ];
    }
    buildRegExp() {
      let regexp = this.#root.buildRegExpStr();
      if (regexp === "") return [
        /^$/,
        [],
        []
      ];
      let captureIndex = 0;
      const indexReplacementMap = [];
      const paramReplacementMap = [];
      regexp = regexp.replace(/#(\d+)|@(\d+)|\.\*\$/g, (_, handlerIndex, paramIndex) => {
        if (handlerIndex !== void 0) {
          indexReplacementMap[++captureIndex] = Number(handlerIndex);
          return "$()";
        }
        if (paramIndex !== void 0) {
          paramReplacementMap[Number(paramIndex)] = ++captureIndex;
          return "";
        }
        return "";
      });
      return [
        new RegExp(`^${regexp}`),
        indexReplacementMap,
        paramReplacementMap
      ];
    }
  };

  // node_modules/hono/dist/router/reg-exp-router/router.js
  function endsWithWildcard(keys) {
    const tail = keys[keys.length - 1];
    return tail === "[^]*" || tail === "(?:|/[^]*)";
  }
  function covers(wildcard, target) {
    const last = wildcard.length - 1;
    for (let i = 0; i < last; i++) if (wildcard[i] !== target[i]) return i === last - 1 && wildcard[i] === "[^/]*" && target.length === i;
    return wildcard[last] === "[^]*" || target.length === last || target[last] === "/";
  }
  var RegExpRouter = class {
    name = "RegExpRouter";
    #handlers;
    #tries;
    constructor() {
      this.#handlers = { ["ALL"]: [] };
      this.#tries = { ["ALL"]: new Trie() };
    }
    #insertPath(method, path) {
      try {
        this.#tries[method].insert(path, !/\*|\/:/.test(path));
      } catch (e) {
        throw e === PATH_ERROR ? new UnsupportedPathError(path) : e;
      }
    }
    add(method, path, handler) {
      const handlers = this.#handlers;
      if (!handlers) throw new Error(MESSAGE_MATCHER_IS_ALREADY_BUILT);
      if (hasProtoParam(path)) throw new UnsupportedPathError(path);
      const tries = this.#tries;
      if (!handlers[method]) {
        tries[method] = new Trie();
        handlers[method] = [...handlers["ALL"]];
        for (const p in tries["ALL"].paths) this.#insertPath(method, p);
      }
      if (path === "/*") path = "*";
      const methods = method === "ALL" ? Object.keys(handlers) : [method];
      const paths = checkOptionalParameter(path) || [path];
      for (const path2 of paths) for (const m of methods) {
        if (!tries[m].paths[path2]) this.#insertPath(m, path2);
        handlers[m].push([handler, path2]);
      }
    }
    match = match;
    buildAllMatchers() {
      const matchers = createNullObject();
      for (const method of Object.keys(this.#handlers)) matchers[method] = this.#buildMatcher(method);
      this.#handlers = this.#tries = void 0;
      return matchers;
    }
    #buildMatcher(method) {
      const handlers = this.#handlers[method];
      const trie = this.#tries[method];
      const staticMap = createNullObject();
      const handlerData = [];
      const [regexp, indexReplacementMap, paramReplacementMap] = trie.buildRegExp();
      const own = createNullObject();
      const entries = handlers.map(([h, p], i) => {
        (own[p] ??= []).push(i);
        return [h, trie.paths[p][1].reduceRight((map, [key, varIndex]) => {
          map[key] = paramReplacementMap[varIndex];
          return map;
        }, createNullObject())];
      });
      const wildcards = Object.keys(own).filter((p) => endsWithWildcard(trie.paths[p][2]));
      for (const path in trie.paths) {
        const [index, , keys] = trie.paths[path];
        const indexes = [...own[path]];
        for (const p of wildcards) if (p !== path && covers(trie.paths[p][2], keys)) indexes.push(...own[p]);
        const data = indexes.sort((a, b) => a - b).map((i) => entries[i]);
        if (index === -1) {
          const last = Math.max(-1, ...data.flatMap(([, map]) => Object.values(map)));
          staticMap[path] = [data, last === -1 ? emptyParam : path.match(regexp).slice(0, last + 1)];
        } else handlerData[index] = data;
      }
      return [
        regexp,
        indexReplacementMap.map((i) => handlerData[i]),
        staticMap
      ];
    }
  };

  // node_modules/hono/dist/router/smart-router/router.js
  var SmartRouter = class {
    name = "SmartRouter";
    #routers = [];
    #routes = [];
    constructor(init) {
      this.#routers = init.routers;
    }
    add(method, path, handler) {
      if (!this.#routes) throw new Error(MESSAGE_MATCHER_IS_ALREADY_BUILT);
      this.#routes.push([
        method,
        path,
        handler
      ]);
    }
    match(method, path) {
      if (!this.#routes) throw new Error("Fatal error");
      const routers = this.#routers;
      const routes = this.#routes;
      const len = routers.length;
      let i = 0;
      let res;
      for (; i < len; i++) {
        const router = routers[i];
        try {
          for (let i2 = 0, len2 = routes.length; i2 < len2; i2++) router.add(...routes[i2]);
          res = router.match(method, path);
        } catch (e) {
          if (e instanceof UnsupportedPathError) continue;
          throw e;
        }
        this.match = router.match.bind(router);
        this.#routers = [router];
        this.#routes = void 0;
        break;
      }
      if (i === len) throw new Error("Fatal error");
      this.name = `SmartRouter + ${this.activeRouter.name}`;
      return res;
    }
    get activeRouter() {
      if (this.#routes || this.#routers.length !== 1) throw new Error("No active router has been determined yet.");
      return this.#routers[0];
    }
  };

  // node_modules/hono/dist/router/trie-router/node.js
  var emptyParams = createNullObject();
  var order = 0;
  var Node3 = class Node4 {
    #methods = [];
    #children = createNullObject();
    #patterns = [];
    #pattern;
    #params = emptyParams;
    insert(method, path, handler) {
      let curNode = this;
      const parts = splitRoutingPath(path);
      const possibleKeys = /* @__PURE__ */ new Set();
      let i = 0;
      for (const p of parts) {
        const nextP = parts[++i];
        const pattern = getPattern(p, nextP) || (p && p.indexOf("*") === p.length - 1 ? p : null);
        const isParam = Array.isArray(pattern);
        const key = isParam ? pattern[0] : pattern || p;
        const child = curNode.#children[key] ||= new Node4();
        if (pattern && !child.#pattern) {
          child.#pattern = pattern;
          curNode.#patterns.push(child);
        }
        curNode = child;
        if (isParam) possibleKeys.add(pattern[1]);
      }
      const methodMap = createNullObject();
      methodMap[method] = {
        handler,
        possibleKeys: [...possibleKeys],
        score: ++order
      };
      curNode.#methods.push(methodMap);
    }
    #pushHandlerSets(handlerSets, node, method, nodeParams, params) {
      for (let i = 0, len = node.#methods.length; i < len; i++) {
        const m = node.#methods[i];
        const handlerSet = m[method] || m["ALL"];
        if (handlerSet) {
          handlerSet.params = createNullObject();
          handlerSets.push(handlerSet);
          for (let i2 = 0, len2 = handlerSet.possibleKeys.length; i2 < len2; i2++) {
            const key = handlerSet.possibleKeys[i2];
            handlerSet.params[key] = params?.[key] && !i2 ? params[key] : nodeParams[key] ?? params?.[key];
          }
        }
      }
    }
    search(method, path) {
      const handlerSets = [];
      this.#params = emptyParams;
      let curNodes = [this];
      const parts = splitPath(path);
      const curNodesQueue = [];
      const len = parts.length;
      let partOffsets = null;
      for (let i = 0; i < len; i++) {
        const part = parts[i];
        const isLast = i === len - 1;
        const tempNodes = [];
        for (let j = 0, len2 = curNodes.length; j < len2; j++) {
          const node = curNodes[j];
          const nextNode = node.#children[part];
          if (nextNode && nextNode.#pattern === void 0) {
            nextNode.#params = node.#params;
            if (isLast) {
              if (nextNode.#children["*"]) this.#pushHandlerSets(handlerSets, nextNode.#children["*"], method, node.#params);
              this.#pushHandlerSets(handlerSets, nextNode, method, node.#params);
            } else tempNodes.push(nextNode);
          }
          for (const child of node.#patterns) {
            const pattern = child.#pattern;
            const params = node.#params === emptyParams ? {} : { ...node.#params };
            if (typeof pattern === "string") {
              if (pattern === "*" || part.startsWith(pattern.slice(0, -1))) {
                this.#pushHandlerSets(handlerSets, child, method, node.#params);
                if (pattern !== "*" || part !== "") {
                  if (isLast && child.#children["*"]) this.#pushHandlerSets(handlerSets, child.#children["*"], method, node.#params);
                  child.#params = params;
                  tempNodes.push(child);
                }
              }
              continue;
            }
            const [, name, matcher] = pattern;
            if (!part && matcher === true) continue;
            if (matcher !== true) {
              if (!partOffsets) {
                partOffsets = [];
                let offset = path[0] === "/" ? 1 : 0;
                for (let p = 0; p < len; p++) {
                  partOffsets[p] = offset;
                  offset += parts[p].length + 1;
                }
              }
              const restPathString = path.slice(partOffsets[i]);
              const m = matcher.exec(restPathString);
              if (m) {
                if (!Object.hasOwn(params, name)) params[name] = m[0];
                this.#pushHandlerSets(handlerSets, child, method, node.#params, params);
                if (m[0].length === restPathString.length && child.#children["*"]) this.#pushHandlerSets(handlerSets, child.#children["*"], method, node.#params, params);
                for (const _ in child.#children) {
                  child.#params = params;
                  const componentCount = m[0].match(/\//g)?.length ?? 0;
                  (curNodesQueue[componentCount] ||= []).push(child);
                  break;
                }
                continue;
              }
            }
            if (matcher === true || matcher.test(part)) {
              if (!Object.hasOwn(params, name)) params[name] = part;
              if (isLast) {
                this.#pushHandlerSets(handlerSets, child, method, params, node.#params);
                if (child.#children["*"]) this.#pushHandlerSets(handlerSets, child.#children["*"], method, params, node.#params);
              } else {
                child.#params = params;
                tempNodes.push(child);
              }
            }
          }
        }
        const shifted = curNodesQueue.shift();
        curNodes = shifted ? tempNodes.concat(shifted) : tempNodes;
      }
      if (handlerSets[1]) handlerSets.sort((a, b) => {
        return a.score - b.score;
      });
      return [handlerSets.map(({ handler, params }) => [handler, params])];
    }
  };

  // node_modules/hono/dist/router/trie-router/router.js
  var TrieRouter = class {
    name = "TrieRouter";
    #node = new Node3();
    add(method, path, handler) {
      if (hasProtoParam(path)) throw new UnsupportedPathError(path);
      for (const result of checkOptionalParameter(path) || [path]) this.#node.insert(method, result, handler);
    }
    match(method, path) {
      return this.#node.search(method, path);
    }
  };

  // node_modules/hono/dist/hono.js
  var Hono3 = class extends Hono {
    constructor(options = {}) {
      super(options);
      this.router = options.router ?? new SmartRouter({ routers: [new RegExpRouter(), new TrieRouter()] });
    }
  };

  // node_modules/hono/dist/middleware/body-limit/index.js
  var ERROR_MESSAGE = "Payload Too Large";
  var bodyLimit = (options) => {
    const onError = options.onError || (() => {
      const res = new Response(ERROR_MESSAGE, { status: 413 });
      throw new HTTPException(413, { res });
    });
    const maxSize = options.maxSize;
    return async function bodyLimit2(c, next) {
      if (!c.req.raw.body) return next();
      const hasTransferEncoding = c.req.raw.headers.has("transfer-encoding");
      if (c.req.raw.headers.has("content-length") && !hasTransferEncoding) return parseInt(c.req.raw.headers.get("content-length") || "0", 10) > maxSize ? onError(c) : next();
      let size = 0;
      let buffer = /* @__PURE__ */ new Uint8Array(0);
      const rawReader = c.req.raw.body.getReader();
      for (; ; ) {
        const { done, value } = await rawReader.read();
        if (done) break;
        const offset = size;
        size += value.length;
        if (size > maxSize) return onError(c);
        if (size > buffer.length) {
          const grown = new Uint8Array(Math.min(maxSize, Math.max(size, buffer.length * 2)));
          grown.set(buffer.subarray(0, offset));
          buffer = grown;
        }
        buffer.set(value, offset);
      }
      c.req.raw = new Request(c.req.raw, { body: buffer.subarray(0, size) });
      return next();
    };
  };

  // src/services/html/escape-html.ts
  var HTML_ENTITY_BY_CHARACTER = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, (character) => HTML_ENTITY_BY_CHARACTER[character] ?? character);
  }

  // src/services/html/html-document.ts
  var PAGE_STYLES = `
:root {
  --color-text: #1f2937;
  --color-muted: #6b7280;
  --color-bg: #ffffff;
  --color-border: #e5e7eb;
  --color-danger: #b91c1c;
  --color-danger-bg: #fef2f2;
  --space-1: 4px;
  --space-2: 8px;
  --space-4: 16px;
  --font: system-ui, -apple-system, "Segoe UI", sans-serif;
  --text-base: 16px;
  --text-title: 24px;
  --width-page: 560px;
}
body { margin: 0; font-family: var(--font); font-size: var(--text-base); color: var(--color-text); background: var(--color-bg); line-height: 1.5; }
main { max-width: var(--width-page); margin: 0 auto; padding: var(--space-4); }
h1 { font-size: var(--text-title); margin: 0 0 var(--space-4); }
ul.task-list { list-style: none; padding: 0; margin: 0; }
.task-row { display: flex; align-items: flex-start; gap: var(--space-2); padding: var(--space-2) 0; border-bottom: 1px solid var(--color-border); }
.task-row input[type="checkbox"] { flex: none; margin-top: 4px; }
.task-title { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.task-done-form { display: contents; }
.task-title--done { text-decoration-line: line-through; color: #595959; }
.empty-task-list { color: var(--color-muted); }
.add-task-form { margin: 0 0 var(--space-4); }
.add-task-row { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); max-width: 100%; }
.add-task-row input[type="text"] { width: 20em; max-width: 100%; box-sizing: border-box; font: inherit; padding: var(--space-1) var(--space-2); border: 1px solid #767676; border-radius: 4px; }
.add-task-row button { font: inherit; }
@media (max-width: 480px) { .add-task-row input[type="text"] { width: 100%; } }
.add-task-error { color: var(--color-danger); margin: var(--space-2) 0 0; }
.error-message { color: var(--color-danger); background: var(--color-danger-bg); padding: var(--space-2) var(--space-4); border-radius: 4px; }
`;
  function renderHtmlDocument(pageTitle, bodyHtml) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(pageTitle)}</title>
<style>${PAGE_STYLES}</style>
</head>
<body>
<main>
${bodyHtml}
</main>
</body>
</html>
`;
  }
  function renderErrorPage(message) {
    const bodyHtml = `<h1>Tasks</h1>
<p role="alert" class="error-message">${escapeHtml(message)}</p>`;
    return renderHtmlDocument("Tasks", bodyHtml);
  }

  // src/components/tasks/add-task-form.ts
  var MAX_TASK_TITLE_CODE_POINTS = 200;
  var TITLE_REQUIRED_MESSAGE = "Title is required";
  var TITLE_TOO_LONG_MESSAGE = "Title must be 200 characters or fewer";
  function validateTaskTitle(rawTitle) {
    const trimmedTitle = (rawTitle ?? "").trim();
    if (trimmedTitle === "") {
      return {
        ok: false,
        error: { errorCode: "TASK_TITLE_REQUIRED", message: TITLE_REQUIRED_MESSAGE }
      };
    }
    const codePointCount = [...trimmedTitle].length;
    if (codePointCount > MAX_TASK_TITLE_CODE_POINTS) {
      return {
        ok: false,
        error: {
          errorCode: "TASK_TITLE_TOO_LONG",
          message: TITLE_TOO_LONG_MESSAGE,
          context: { codePointCount }
        }
      };
    }
    return { ok: true, title: trimmedTitle };
  }
  function renderAddTaskForm(state) {
    const draftValue = escapeHtml(state.titleDraft ?? "");
    const hasError = state.addTaskError !== void 0;
    const errorAttributes = hasError ? ' aria-invalid="true" aria-describedby="task-title-error"' : "";
    const errorLine = hasError ? `
<p id="task-title-error" role="alert" data-testid="add-task-error" class="add-task-error">${escapeHtml(state.addTaskError ?? "")}</p>` : "";
    return `<form method="post" action="/tasks" data-testid="add-task-form" class="add-task-form">
<div class="add-task-row">
<label for="task-title">Title</label>
<input id="task-title" name="title" type="text" autocomplete="off" autofocus value="${draftValue}"${errorAttributes}>
<button type="submit">Add</button>
</div>${errorLine}
</form>`;
  }

  // src/components/tasks/task-list-page.ts
  function renderTaskRow(task) {
    const titleId = `task-title-${task.id}`;
    const titleHtml = escapeHtml(task.title);
    if (task.done) {
      return `<li data-testid="task-row" class="task-row">
<input type="checkbox" aria-labelledby="${titleId}" checked disabled>
<span data-testid="task-title" class="task-title task-title--done" id="${titleId}">${titleHtml}</span>
</li>`;
    }
    return `<li data-testid="task-row" class="task-row">
<form class="task-done-form" method="post" action="/tasks/${task.id}/done"><input type="checkbox" aria-labelledby="${titleId}" onchange="this.form.submit()"></form>
<span data-testid="task-title" class="task-title" id="${titleId}">${titleHtml}</span>
</li>`;
  }
  function renderTaskList(tasks) {
    if (tasks.length === 0) {
      return '<p data-testid="empty-task-list" class="empty-task-list">No tasks yet</p>';
    }
    return `<ul class="task-list">
${tasks.map(renderTaskRow).join("\n")}
</ul>`;
  }
  function renderTaskListPage(view) {
    const addTaskForm = renderAddTaskForm({
      addTaskError: view.addTaskError,
      titleDraft: view.titleDraft
    });
    const bodyHtml = `<h1>Tasks</h1>
${addTaskForm}
${renderTaskList(view.tasks)}`;
    return renderHtmlDocument("Tasks", bodyHtml);
  }

  // src/components/tasks/task-id-param.ts
  var CANONICAL_TASK_ID_PATTERN = /^[1-9][0-9]*$/;
  function parseTaskIdParam(rawTaskId) {
    if (!CANONICAL_TASK_ID_PATTERN.test(rawTaskId)) return void 0;
    const taskId = Number(rawTaskId);
    return Number.isSafeInteger(taskId) ? taskId : void 0;
  }

  // src/components/tasks/task-not-found-page.ts
  function renderTaskNotFoundPage() {
    const bodyHtml = `<h1>Task not found</h1>
<p><a href="/">Back to tasks</a></p>`;
    return renderHtmlDocument("Task not found", bodyHtml);
  }

  // src/components/tasks/task-queries.ts
  function readNumberColumn(row, column) {
    const value = row[column];
    if (typeof value !== "number") {
      throw new Error(`tasks.${column} must be a number; got ${typeof value}`);
    }
    return value;
  }
  function mapRowToTask(row) {
    const title = row.title;
    if (typeof title !== "string") {
      throw new Error(`tasks.title must be text; got ${typeof title}`);
    }
    return {
      id: readNumberColumn(row, "id"),
      title,
      done: readNumberColumn(row, "done") === 1,
      createdAtMs: readNumberColumn(row, "created_at_ms")
    };
  }
  function listTasksOldestFirst(database) {
    const rows = database.prepare("SELECT id, title, done, created_at_ms FROM tasks ORDER BY created_at_ms, id").all();
    return rows.map(mapRowToTask);
  }
  function insertTask(database, title, createdAtMs) {
    const row = database.prepare(
      "INSERT INTO tasks (title, done, created_at_ms) VALUES (?, 0, ?) RETURNING id, title, done, created_at_ms"
    ).get(title, createdAtMs);
    if (row === void 0) {
      throw new Error("INSERT INTO tasks returned no row");
    }
    return mapRowToTask(row);
  }
  function findTaskById(database, taskId) {
    const row = database.prepare("SELECT id, title, done, created_at_ms FROM tasks WHERE id = ?").get(taskId);
    return row === void 0 ? void 0 : mapRowToTask(row);
  }
  function markTaskDone(database, taskId) {
    database.prepare("UPDATE tasks SET done = 1 WHERE id = ?").run(taskId);
  }

  // src/components/tasks/task-routes.ts
  var MAX_ADD_TASK_BODY_BYTES = 64 * 1024;
  async function readPostedTitle(c) {
    try {
      const formBody = await c.req.parseBody();
      return typeof formBody.title === "string" ? formBody.title : void 0;
    } catch {
      return void 0;
    }
  }
  function respondWithTaskListPage(c, database, status, pageExtras) {
    try {
      const tasks = listTasksOldestFirst(database);
      return c.html(renderTaskListPage({ ...pageExtras, tasks }), status);
    } catch (error) {
      console.error("Could not load tasks", error);
      return c.html(renderErrorPage("Could not load tasks"), 500);
    }
  }
  async function handleAddTaskPost(c, database) {
    const rawTitle = await readPostedTitle(c);
    const validation = validateTaskTitle(rawTitle);
    if (!validation.ok) {
      const titleDraft = validation.error.errorCode === "TASK_TITLE_TOO_LONG" ? rawTitle ?? "" : "";
      return respondWithTaskListPage(c, database, 400, {
        addTaskError: validation.error.message,
        titleDraft
      });
    }
    try {
      insertTask(database, validation.title, Date.now());
    } catch (error) {
      console.error("Could not save task", error);
      return c.html(renderErrorPage("Could not save task"), 500);
    }
    return c.redirect("/", 303);
  }
  function handleCompleteTaskPost(c, database) {
    const taskId = parseTaskIdParam(c.req.param("id") ?? "");
    const task = taskId === void 0 ? void 0 : findTaskById(database, taskId);
    if (task === void 0) {
      return c.html(renderTaskNotFoundPage(), 404);
    }
    if (!task.done) {
      markTaskDone(database, task.id);
    }
    return c.redirect("/", 303);
  }
  function createTaskRoutes(database) {
    const taskRoutes = new Hono3();
    taskRoutes.get("/", (c) => respondWithTaskListPage(c, database, 200, {}));
    taskRoutes.post(
      "/tasks",
      bodyLimit({ maxSize: MAX_ADD_TASK_BODY_BYTES }),
      (c) => handleAddTaskPost(c, database)
    );
    taskRoutes.post("/tasks/:id/done", (c) => handleCompleteTaskPost(c, database));
    return taskRoutes;
  }

  // src/components/tasks/task-table-schema.ts
  var CREATE_TASKS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
  created_at_ms INTEGER NOT NULL
)`;
  function createTasksTableIfMissing(database) {
    database.exec(CREATE_TASKS_TABLE_SQL);
  }

  // src/app.ts
  function createApp(database) {
    createTasksTableIfMissing(database);
    const app = new Hono3();
    app.get("/health", (c) => c.json({ status: "ok" }));
    app.route("/", createTaskRoutes(database));
    return app;
  }

  // src/browser/browser-database-storage.ts
  var STORAGE_NAME = "todo-app";
  var STORE_NAME = "files";
  var DATABASE_FILE_KEY = "todo-app.db";
  function openStorage() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(STORAGE_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function runInStore(mode, action) {
    const storage = await openStorage();
    try {
      return await new Promise((resolve, reject) => {
        const transaction = storage.transaction(STORE_NAME, mode);
        const request = action(transaction.objectStore(STORE_NAME));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onerror = () => reject(transaction.error);
      });
    } finally {
      storage.close();
    }
  }
  async function loadSavedDatabaseFile() {
    const saved = await runInStore("readonly", (store) => store.get(DATABASE_FILE_KEY));
    return saved instanceof Uint8Array ? saved : void 0;
  }
  async function saveDatabaseFile(bytes) {
    await runInStore("readwrite", (store) => store.put(bytes, DATABASE_FILE_KEY));
  }

  // src/browser/browser-sqlite-database.ts
  function readAllRows(database, sql, params) {
    const statement = database.prepare(sql);
    try {
      statement.bind(params);
      const rows = [];
      while (statement.step()) rows.push(statement.getAsObject());
      return rows;
    } finally {
      statement.free();
    }
  }
  function wrapBrowserSqliteDatabase(database) {
    const browserDatabase = {
      exec: (sql) => {
        database.exec(sql);
      },
      prepare: (sql) => ({
        all: (...params) => readAllRows(database, sql, params),
        get: (...params) => readAllRows(database, sql, params)[0],
        run: (...params) => {
          readAllRows(database, sql, params);
          return { changes: database.getRowsModified() };
        }
      })
    };
    return browserDatabase;
  }

  // src/browser/service-worker.ts
  var worker = self;
  var SQLITE_WASM_PATH = "/sql-wasm.wasm";
  async function startApp() {
    const sqlite = await (0, import_sql.default)({ locateFile: () => SQLITE_WASM_PATH });
    const database = new sqlite.Database(await loadSavedDatabaseFile());
    return {
      app: createApp(wrapBrowserSqliteDatabase(database)),
      saveToStorage: () => saveDatabaseFile(database.export())
    };
  }
  var runningApp;
  var requestQueue = Promise.resolve();
  function isAppRoute(url) {
    if (url.origin !== worker.location.origin) return false;
    return url.pathname === "/" || url.pathname === "/health" || url.pathname.startsWith("/tasks");
  }
  function answerWithApp(request) {
    const answer = requestQueue.then(async () => {
      runningApp ??= startApp().catch((error) => {
        runningApp = void 0;
        throw error;
      });
      const { app, saveToStorage } = await runningApp;
      const response = await app.fetch(request);
      if (request.method !== "GET") await saveToStorage();
      return response;
    });
    requestQueue = answer.catch(() => void 0);
    return answer;
  }
  worker.addEventListener("install", (event) => event.waitUntil(worker.skipWaiting()));
  worker.addEventListener("activate", (event) => event.waitUntil(worker.clients.claim()));
  worker.addEventListener("fetch", (event) => {
    if (isAppRoute(new URL(event.request.url))) event.respondWith(answerWithApp(event.request));
  });
})();
