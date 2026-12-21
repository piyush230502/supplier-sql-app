const { getConnection } = require('../helpers/helper');
const { TABLES } = require('../constant');

const insertSupplierDetails = async (req, res) => {
  let connection;

  try {
    const supplierRequest = req.body?.data;
    const supplierData = supplierRequest?.supplier;
    const channelData = supplierRequest?.channels;

    if (supplierRequest && (supplierRequest.supplier !== undefined || supplierRequest.channels !== undefined)) {
      const addressInfo = supplierData?.AddressInfo;
      const address1 = addressInfo?.Address1;
      const address2 = addressInfo?.Address2;
      const country = address1?.Country?.Description;

      if (
        !supplierData || typeof supplierData !== 'object' || Array.isArray(supplierData) ||
        supplierData.Code === undefined || supplierData.Code === null || supplierData.Code === '' ||
        supplierData.Name === undefined || supplierData.Name === null || supplierData.Name === '' ||
        supplierData.CustomName === undefined || supplierData.CustomName === null || supplierData.CustomName === '' ||
        !address1 || address1.Address === undefined || address1.Address === null || address1.Address === '' ||
        !address2 || address2.Address === undefined || address2.Address === null || address2.Address === '' ||
        address1.PostalCode === undefined || address1.PostalCode === null || address1.PostalCode === '' ||
        country === undefined || country === null || country === '' ||
        !Array.isArray(channelData) || channelData.length === 0 ||
        channelData.some(channel => !channel || typeof channel !== 'object' || Array.isArray(channel) ||
          channel.FullChannelName === undefined || channel.FullChannelName === null || channel.FullChannelName === '')
      ) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
          message: 'Supplier details, address values, and channel FullChannelName are required',
        });
      }

      connection = await getConnection();
      if (!connection) {
        return res.status(500).json({
          success: false,
          error: 'Database error',
          message: 'Unable to establish a database connection',
        });
      }

      await connection.beginTransaction();

      try {
        const channelNames = channelData.map(channel => String(channel.FullChannelName));
        if (new Set(channelNames).size !== channelNames.length) {
          await connection.rollback();
          return res.status(200).json({
            success: false,
            code: 413,
            error: 'Duplicate record',
            message: 'Duplicate channel FullChannelName in request',
          });
        }

        for (const channel of channelData) {
          const [existingChannel] = await connection.query(
            `SELECT 1 FROM ${TABLES.OAS_LINK_ELEMENT} WHERE code = ? AND cmpcode = ? LIMIT 1`,
            [String(supplierData.Code), String(channel.FullChannelName)]
          );

          if (existingChannel.length > 0) {
            await connection.rollback();
            return res.status(200).json({
              success: false,
              code: 413,
              error: 'Duplicate record',
              message: 'Supplier channel already exists',
            });
          }
        }

        const [existingSupplier] = await connection.query(
          `SELECT 1 FROM ${TABLES.OAS_LINK_ELEMENT} WHERE code = ? LIMIT 1`,
          [String(supplierData.Code)]
        );

        if (existingSupplier.length > 0) {
          await connection.rollback();
          return res.status(200).json({
            success: false,
            code: 413,
            error: 'Duplicate record',
            message: 'Supplier already exists',
          });
        }

        for (const channel of channelData) {
          const cmpcode = String(channel.FullChannelName);

          await connection.query(
            `INSERT INTO ${TABLES.OAS_LINK_ELEMENT} (cmpcode, code, name, sname, cur, settle) VALUES (?, ?, ?, ?, ?, ?)`,
            [cmpcode, String(supplierData.Code), String(supplierData.Name), String(supplierData.CustomName), null, null]
          );

          await connection.query(
            `INSERT INTO ${TABLES.OAS_LINK_ADDR_LIST} (cmpcode, elmcode, name, add1, add2, add4, add6, postcode, country) VALUES (?, NULL, ?, ?, ?, NULL, NULL, ?, ?)`,
            [
              cmpcode,
              String(supplierData.Name),
              String(address1.Address),
              String(address2.Address),
              String(address1.PostalCode),
              String(country),
            ]
          );

          await connection.query(
            `INSERT INTO ${TABLES.OAS_LINK_GRP_LIST} (cmpcode, elmcode, grpcode) VALUES (?, NULL, NULL)`,
            [cmpcode]
          );

          await connection.query(
            `INSERT INTO ${TABLES.OAS_LINK_MEDIA_LIST} (cmpcode, elmcode, lstseqno, medcode) VALUES (?, NULL, ?, ?)`,
            [cmpcode, 1, 'TT']
          );
        }

        await connection.commit();

        return res.status(200).json({
          success: true,
          data: {
            channelsInserted: channelData.length,
          },
          message: 'Supplier inserted successfully',
        });
      } catch (err) {
        await connection.rollback();
        throw err;
      }
    }

    const body = req.body;
    const payload = body?.data && typeof body.data === 'object' ? body.data : body;
    const supplierObj = payload.data.supplier;
    const channels = payload.data.channels
    const element = payload?.oas_linkelement;
    const address = payload?.oas_linkaddrlist;
    const group = payload?.oas_linkgrplist;
    const mediaList = payload?.oas_linkmedialist;

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request',
        message: 'Request body must be a valid JSON object',
      });
    }

    if (!element || typeof element !== 'object' || Array.isArray(element)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'oas_linkelement must be an object',
      });
    }

    const requiredElementFields = [
      element.seqno,
      element.cmpcode,
      element.code,
      element.name,
      element.sname,
    ];

    if (requiredElementFields.some(value => value === undefined || value === null || value === '')) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'oas_linkelement requires seqno, cmpcode, code, name, and sname',
      });
    }
    //for loop : for channels 

    const seqno = Number(element.seqno);
    const cmpcode = String(element.cmpcode);
    const code = String(element.code);
    const name = String(element.name);
    const sname = String(element.sname);

    if (!Number.isInteger(seqno)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid fields',
        message: 'oas_linkelement.seqno must be a valid integer',
      });
    }

    if (cmpcode.length > 20 || code.length > 50 || name.length > 255 || sname.length > 20) {
      return res.status(400).json({
        success: false,
        error: 'Invalid field length',
        message: 'An oas_linkelement value exceeds its database column length',
      });
    }

    if (!address || typeof address !== 'object' || Array.isArray(address)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'oas_linkaddrlist must be an object',
      });
    }

    if (
      address.seqno === undefined || address.cmpcode === undefined || address.elmcode === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'oas_linkaddrlist requires seqno, cmpcode, and elmcode',
      });
    }

    if (!group || typeof group !== 'object' || Array.isArray(group)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'oas_linkgrplist must be an object',
      });
    }

    if (
      group.seqno === undefined || group.cmpcode === undefined ||
      group.elmcode === undefined || group.grpcode === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'oas_linkgrplist requires seqno, cmpcode, elmcode, and grpcode',
      });
    }

    if (!Array.isArray(mediaList) || mediaList.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'oas_linkmedialist must be a non-empty array',
      });
    }

    for (const [index, media] of mediaList.entries()) {
      if (
        !media || typeof media !== 'object' || Array.isArray(media) ||
        media.seqno === undefined || media.cmpcode === undefined ||
        media.elmcode === undefined || media.lstseqno === undefined ||
        media.medcode === undefined || media.medcode === ''
      ) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
          message: `oas_linkmedialist[${index}] requires seqno, cmpcode, elmcode, lstseqno, and medcode`,
        });
      }

      if (!Number.isInteger(Number(media.seqno)) || !Number.isInteger(Number(media.lstseqno))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid fields',
          message: `oas_linkmedialist[${index}] seqno and lstseqno must be valid integers`,
        });
      }
    }

    const addressSeqno = Number(address.seqno);
    const groupSeqno = Number(group.seqno);
    if (!Number.isInteger(addressSeqno) || !Number.isInteger(groupSeqno)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid fields',
        message: 'oas_linkaddrlist.seqno and oas_linkgrplist.seqno must be valid integers',
      });
    }

    connection = await getConnection();
    await connection.beginTransaction();

    try {
      // Table 1: oas_linkelement — core supplier record
      await connection.query(
        `INSERT INTO ${TABLES.OAS_LINK_ELEMENT} (seqno, cmpcode, code, name, sname, cur, settle) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [seqno, cmpcode, code, name, sname, element.cur ?? null, element.settle ?? null]
      );

      // Table 2: oas_linkaddrlist — supplier address record
      await connection.query(
        `INSERT INTO ${TABLES.OAS_LINK_ADDR_LIST} (seqno, cmpcode, elmcode, name, add1, add2, add4, add6, postcode, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          addressSeqno,
          address.cmpcode,
          address.elmcode,
          address.name ?? null,
          address.add1 ?? null,
          address.add2 ?? null,
          address.add4 ?? null,
          address.add6 ?? null,
          address.postcode !== undefined && address.postcode !== null
            ? String(address.postcode)
            : null,
          address.country ?? null,
        ]
      );

      // Table 3: oas_linkgrplist — supplier group record
      await connection.query(
        `INSERT INTO ${TABLES.OAS_LINK_GRP_LIST} (seqno, cmpcode, elmcode, grpcode) VALUES (?, ?, ?, ?)`,
        [groupSeqno, group.cmpcode, group.elmcode, group.grpcode]
      );

      // Table 4: oas_linkmedialist — insert each supplied media record
      for (const media of mediaList) {
        await connection.query(
          `INSERT INTO ${TABLES.OAS_LINK_MEDIA_LIST} (seqno, cmpcode, elmcode, lstseqno, medcode) VALUES (?, ?, ?, ?, ?)`,
          [Number(media.seqno), media.cmpcode, media.elmcode, Number(media.lstseqno), media.medcode]
        );
      }

      await connection.commit();

      return res.status(200).json({
        success: true,
        data: {
          seqno,
          cmpcode,
          code,
        },
        message: 'Supplier inserted successfully',
      });
    } catch (err) {
      await connection.rollback();
      throw err;
    }
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(200).json({
        success: false,
        code: 413,
        error: 'Duplicate record',
        message: 'Supplier already exists for the supplied key values',
      });
    }

    console.error('[supplierController] Insert supplier error:', err);
    return res.status(500).json({
      success: false,
      error: 'Database error',
      message: err.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

module.exports = {
  insertSupplierDetails,
};
